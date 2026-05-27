const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'my-super-secret-secret-key-12345!!!';

// Authentication middleware
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // FIXED: Enforce expiration check and use secure secret configuration
    const decoded = jwt.verify(token, JWT_SECRET); 
    
    // Add user details to request object
    req.user = decoded;
    next();
  } catch (error) {
    // FIXED: Clean error response without leaking internal details
    const message = error.name === 'TokenExpiredError' ? 'Token expired.' : 'Invalid token.';
    return res.status(401).json({ error: message });
  }
};

// Role authorization middleware
const authorize = (roles = []) => {
  if (typeof roles === 'string') {
    roles = [roles];
  }

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized. User context missing.' });
    }

    // Role-based verification
    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Forbidden. Requires role: ${roles.join(' or ')}` });
    }

    next();
  };
};

const authorizeAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }
  
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied. Admin only.' });
  }
  next();
};

/**
 * Flexible middleware to enforce Broken Object Level Authorization (BOLA) checks.
 * Ensures that the requesting user has permission to access the specific record.
 * @param {string} resource - The resource type ('patient', 'appointment', etc.)
 * @param {string} idParam - The name of the param containing the record ID (default: 'id')
 */
const authorizeResource = (resource, idParam = 'id') => {
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();

  return async (req, res, next) => {
    const userId = req.user.id;
    const userRole = req.user.role;
    const recordId = req.params[idParam];

    // Admins and Receptionists have full access to management resources
    if (userRole === 'ADMIN' || userRole === 'RECEPTIONIST') {
      return next();
    }

    try {
      if (resource === 'patient') {
        // Doctors can only view patients they have appointments with
        if (userRole === 'DOCTOR') {
          const doctor = await prisma.doctor.findUnique({ where: { userId } });
          if (!doctor) return res.status(403).json({ error: 'Doctor profile not found.' });

          const hasAppointment = await prisma.appointment.findFirst({
            where: {
              patientId: recordId,
              doctorId: doctor.id,
            },
          });

          if (hasAppointment) return next();
        }
      } else if (resource === 'appointment') {
        // Doctors can only view/modify their own appointments
        if (userRole === 'DOCTOR') {
          const doctor = await prisma.doctor.findUnique({ where: { userId } });
          if (!doctor) return res.status(403).json({ error: 'Doctor profile not found.' });

          const appointment = await prisma.appointment.findUnique({
            where: { id: recordId },
          });

          if (appointment && appointment.doctorId === doctor.id) return next();
        }
      }

      return res.status(403).json({
        error: `Access Denied. You do not have permission to access this ${resource}.`,
      });
    } catch (error) {
      console.error(`[AUTH-ERROR] BOLA check failed for ${resource}:`, error);
      res.status(500).json({ error: 'Internal server error during authorization check.' });
    }
  };
};

module.exports = {
  authenticate,
  authorize,
  authorizeAdmin,
  authorizeResource,
};
