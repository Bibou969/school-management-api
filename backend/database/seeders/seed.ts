import bcrypt from 'bcryptjs';
// Adapte l'import à ton client SQLite/DB (ex: better-sqlite3 ou pg)
import { db } from '../../src/config/db';

export async function runSeed() {
  const passwordHash = await bcrypt.hash('Admin1234!', 10);

  // 1. Utilisateur de test (à documenter dans README.md)
  db.prepare(`
    INSERT OR IGNORE INTO users (id, name, email, password)
    VALUES (?, ?, ?, ?)
  `).run(1, 'Admin Ecole', 'admin@ecole.test', passwordHash);

  // 2. Formateurs (3)
  const instructors = [
    [1, 'Dr. Lucas Martin', 'lucas.martin@ecole.test', 'Architecture Backend & API'],
    [2, 'Nadia Benali', 'nadia.benali@ecole.test', 'DevOps & Cloud'],
    [3, 'Samuel Kouassi', 'samuel.kouassi@ecole.test', 'IA Appliquée & Data'],
  ];
  for (const row of instructors) {
    db.prepare(`
      INSERT OR IGNORE INTO instructors (id, name, email, specialty)
      VALUES (?, ?, ?, ?)
    `).run(...row);
  }

  // 3. Cours (5)
  const courses = [
    [1, 'API REST Node.js', 'Conception API REST', null, 120, 24, 1],
    [2, 'Docker & CI/CD', 'Conteneurisation', null, 150, 18, 2],
    [3, 'LLM en production', 'Intégration API IA', null, 200, 16, 3],
    [4, 'Sécurité Web & JWT', 'Auth et webhooks', null, 90, 12, 1],
    [5, 'SQL & Indexation', 'Optimisation requêtes', null, 110, 14, 2],
  ];
  for (const row of courses) {
    db.prepare(`
      INSERT OR IGNORE INTO courses (id, title, description, ai_description, price, duration_hours, instructor_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(...row);
  }

  // 4. Étudiants (4)
  const students = [
    [1, 'Amine Diallo', 'amine.diallo@etu.test', '+261340000001', '2026-10-01 09:00:00'],
    [2, 'Claire Moreau', 'claire.moreau@etu.test', '+261340000002', '2026-10-05 10:30:00'],
    [3, 'Yanis Haddad', 'yanis.haddad@etu.test', '+261340000003', '2026-10-12 14:00:00'],
    [4, 'Zo Rakoto', 'zo.rakoto@etu.test', '+261340000004', '2026-10-18 08:15:00'],
  ];
  for (const row of students) {
    db.prepare(`
      INSERT OR IGNORE INTO students (id, name, email, phone, enrolled_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(...row);
  }

  // 5. Enrollments (6)
  const enrollments = [
    [1, 1, 1, 'active', 'paid'],
    [2, 1, 2, 'pending', 'unpaid'],
    [3, 2, 1, 'completed', 'paid'],
    [4, 2, 3, 'active', 'paid'],
    [5, 3, 4, 'pending', 'unpaid'],
    [6, 4, 5, 'active', 'paid'],
  ];
  for (const row of enrollments) {
    db.prepare(`
      INSERT OR IGNORE INTO enrollments (id, student_id, course_id, status, payment_status)
      VALUES (?, ?, ?, ?, ?)
    `).run(...row);
  }
}