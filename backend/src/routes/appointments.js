const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorizeResource } = require('../middleware/auth');
const { z } = require('zod');

const router = express.Router();
const prisma = new PrismaClient();

// Validation schema for appointment booking
const appointmentSchema = z.object({
  patientId: z.string().uuid(),
  doctorId: z.string().uuid(),
  appointmentDate: z.string().datetime(),
  reason: z.string().max(500).optional(),
});

// GET /api/appointments
// List all appointments
// PERFORMANCE BUG: Classic N+1 Query Issue!
// Instead of using Prisma's include, it loops through each appointment and executes
// individual select statements for Patient and Doctor details.
router.get('/', authenticate, async (req, res) => {
  try {
    const { doctorId, status } = req.query;
    const { role, id } = req.user;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const where = {};
    if (status) where.status = status;

    // BOLA FIX: Enforce doctor-specific view or allow management roles to see all
    if (role === 'DOCTOR') {
      const doctor = await prisma.doctor.findUnique({ where: { userId: id } });
      if (!doctor) return res.status(403).json({ error: 'Doctor profile not found' });
      where.doctorId = doctor.id;
    } else if (doctorId) {
      // Admins/Receptionists can filter by doctorId
      where.doctorId = doctorId;
    }

    // Fetch total count for pagination metadata
    const total = await prisma.appointment.count({ where });

    // Fetch core appointments with eager loading to solve N+1 problem and pagination
    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: { appointmentDate: 'asc' },
      skip,
      take: limit,
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            phoneNumber: true,
            age: true,
            medicalHistory: true,
          }
        },
        doctor: {
          select: {
            id: true,
            name: true,
            specialization: true,
          }
        }
      }
    });

    res.json({
      success: true,
      count: appointments.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      appointments: appointments,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve appointments', details: error.message });
  }
});

// POST /api/appointments
// Book an appointment
// FIXED: Using prisma.$transaction and Zod validation to prevent race conditions and mass assignment.
router.post('/', authenticate, async (req, res) => {
  try {
    // 1. Strict Input Validation (Mass Assignment Prevention)
    const validation = appointmentSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ 
        error: 'Invalid appointment data', 
        details: validation.error.format() 
      });
    }

    const { patientId, doctorId, appointmentDate, reason } = validation.data;
    const appDate = new Date(appointmentDate);

    // 2. Atomic Transaction to prevent double booking race conditions
    const appointment = await prisma.$transaction(async (tx) => {
      // Check for existing booking within the transaction (isolated)
      const existingBooking = await tx.appointment.findFirst({
        where: {
          doctorId,
          appointmentDate: appDate,
          status: { not: 'CANCELLED' },
        },
      });

      if (existingBooking) {
        throw new Error('Double booking blocked. Doctor already has an appointment at this time.');
      }

      // Create appointment
      return await tx.appointment.create({
        data: {
          patientId,
          doctorId,
          appointmentDate: appDate,
          reason: reason || '',
          status: 'PENDING',
        },
      });
    });

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment,
    });
  } catch (error) {
    const status = error.message.includes('Double booking') ? 400 : 500;
    res.status(status).json({ error: error.message });
  }
});

// PATCH /api/appointments/:id
// Update appointment status (COMPLETED, CANCELLED, etc.)
router.patch('/:id', authenticate, authorizeResource('appointment'), async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const updated = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status },
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update appointment', details: error.message });
  }
});

module.exports = router;
