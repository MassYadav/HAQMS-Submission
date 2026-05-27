const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorizeAdmin, authorizeResource } = require('../middleware/auth');
const { z } = require('zod');

const router = express.Router();
const prisma = new PrismaClient();

// Validation schema for patient registration (Mass Assignment Prevention)
const patientSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().optional().nullable(),
  phoneNumber: z.string().min(5).max(20).regex(/^\+?[\d\s-]+$/, "Invalid phone number format"),
  age: z.number().int().min(0).max(150),
  gender: z.enum(['Male', 'Female', 'Other', 'Prefer not to say']),
  medicalHistory: z.string().max(2000).optional().nullable(),
});

// GET /api/patients
// Get all patients with search, filtering, and efficient database-level pagination
router.get('/', authenticate, async (req, res) => {
  try {
    const { search, gender } = req.query;
    const { role, id } = req.user;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    let where = {
      AND: []
    };

    // BOLA FIX: Doctors should only see patients they are assigned to
    if (role === 'DOCTOR') {
      const doctor = await prisma.doctor.findUnique({ where: { userId: id } });
      if (!doctor) return res.status(403).json({ error: 'Doctor profile not found' });

      where.AND.push({
        appointments: {
          some: {
            doctorId: doctor.id
          }
        }
      });
    }

    // Database-level filtering for search
    if (search) {
      where.AND.push({
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { phoneNumber: { contains: search } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      });
    }

    // Database-level filtering for gender
    if (gender && gender !== 'All') {
      where.AND.push({ gender: { equals: gender, mode: 'insensitive' } });
    }

    // Fetch total count for pagination metadata
    const totalPatients = await prisma.patient.count({ where });

    // Efficient: Retrieve matching rows with take/skip limits at database level
    const patients = await prisma.patient.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    const totalPages = Math.ceil(totalPatients / limit);

    // Consistent Response style
    res.json({
      success: true,
      patients,
      pagination: {
        page,
        limit,
        totalPatients,
        totalPages,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch patients', details: error.message });
  }
});

// GET /api/patients/:id
// Get patient details by ID. Notice N+1 issue could be placed here or in appointments,
// but let's make it fetch the patient with their appointments and tokens.
router.get('/:id', authenticate, authorizeResource('patient'), async (req, res) => {
  try {
    const patient = await prisma.patient.findUnique({
      where: { id: req.params.id },
      include: {
        appointments: {
          orderBy: { appointmentDate: 'desc' },
          include: {
            doctor: {
              select: {
                name: true,
                specialization: true
              }
            }
          }
        },
        queueTokens: {
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      },
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json(patient);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve patient details', details: error.message });
  }
});

// POST /api/patients (Register patient)
// FIXED: Using Zod validation to prevent mass assignment and ensure consistent data.
router.post('/', authenticate, async (req, res) => {
  try {
    // 1. Strict Input Validation (Mass Assignment Prevention)
    const validation = patientSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ 
        error: 'Invalid patient data', 
        details: validation.error.format() 
      });
    }

    const { name, email, phoneNumber, age, gender, medicalHistory } = validation.data;

    const patient = await prisma.patient.create({
      data: {
        name,
        email,
        phoneNumber,
        age,
        gender,
        medicalHistory,
      },
    });

    res.status(201).json(patient);
  } catch (error) {
    res.status(500).json({ error: 'Failed to register patient', details: error.message });
  }
});

// DELETE /api/patients/:id
// Delete patient record
router.delete('/:id', authenticate, authorizeAdmin, async (req, res) => {
  try {
    await prisma.patient.delete({
      where: { id: req.params.id },
    });
    res.json({ message: 'Patient record deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete patient' });
  }
});

module.exports = router;
