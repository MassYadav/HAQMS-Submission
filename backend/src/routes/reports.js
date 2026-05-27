const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/reports/doctor-stats
// Highly inefficient nested loop aggregate reporting for admin/receptionists dashboard
// PERFORMANCE BUG: Performs multiple nested DB queries inside a loop for every doctor.
// FIXED: Using Prisma include to eagerly load relations and perform counts in a single query.
router.get('/doctor-stats', authenticate, authorize(['ADMIN', 'RECEPTIONIST']), async (req, res) => {
  try {
    const start = Date.now();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Fetch all doctors with their related counts in a single efficient query
    const doctors = await prisma.doctor.findMany({
      include: {
        appointments: {
          select: {
            status: true,
          }
        },
        queueTokens: {
          where: {
            createdAt: { gte: today },
          },
          select: {
            id: true,
          }
        }
      }
    });

    const reportData = doctors.map(doc => {
      const totalAppointments = doc.appointments.length;
      const completedAppointments = doc.appointments.filter(a => a.status === 'COMPLETED').length;
      const cancelledAppointments = doc.appointments.filter(a => a.status === 'CANCELLED').length;
      const todayQueueSize = doc.queueTokens.length;
      const revenue = completedAppointments * doc.consultationFee;

      return {
        id: doc.id,
        name: doc.name,
        specialization: doc.specialization,
        department: doc.department,
        totalAppointments,
        completedAppointments,
        cancelledAppointments,
        todayQueueSize,
        revenue,
      };
    });

    const durationMs = Date.now() - start;

    res.json({
      success: true,
      timeTakenMs: durationMs,
      data: reportData,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate report', details: error.message });
  }
});

module.exports = router;
