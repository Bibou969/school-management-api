
import { Router } from 'express';

import authRoutes from './authRoutes';
import studentRoutes from './studentRoutes';
import instructorRoutes from './instructorRoutes';
import courseRoutes from './courseRoutes';
import enrollmentRoutes from './enrollmentRoutes';
import webhookRoutes from './webhookRoutes';

const router = Router();

// Authentification
router.use('/auth', authRoutes);

// Gestion des étudiants
router.use('/students', studentRoutes);

// Gestion des formateurs
router.use('/instructors', instructorRoutes);

// Gestion des cours
router.use('/courses', courseRoutes);

// Gestion des inscriptions
router.use('/enrollments', enrollmentRoutes);

// Webhook de paiement
router.use('/webhooks', webhookRoutes);

export default router;
