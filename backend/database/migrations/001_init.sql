
PRAGMA foreign_keys = ON;

-- =====================================
-- 1. UTILISATEURS
-- =====================================
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- 2. ETUDIANTS
-- =====================================
CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  enrolled_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- 3. FORMATEURS
-- =====================================
CREATE TABLE IF NOT EXISTS instructors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  specialty TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- 4. FORMATIONS
-- =====================================
CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  ai_description TEXT DEFAULT NULL,
  price REAL NOT NULL DEFAULT 0,
  duration_hours INTEGER NOT NULL DEFAULT 1,
  instructor_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (instructor_id)
    REFERENCES instructors(id)
    ON DELETE RESTRICT
);

-- =====================================
-- 5. INSCRIPTIONS
-- =====================================
CREATE TABLE IF NOT EXISTS enrollments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  course_id INTEGER NOT NULL,

  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'completed')),

  payment_status TEXT NOT NULL DEFAULT 'unpaid'
    CHECK (payment_status IN ('unpaid', 'paid')),

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (student_id)
    REFERENCES students(id)
    ON DELETE CASCADE,

  FOREIGN KEY (course_id)
    REFERENCES courses(id)
    ON DELETE CASCADE,

  UNIQUE (student_id, course_id)
);

-- =====================================
-- 6. INDEX POUR LES RELATIONS
-- =====================================
CREATE INDEX IF NOT EXISTS idx_enrollments_student
ON enrollments(student_id);

CREATE INDEX IF NOT EXISTS idx_enrollments_course
ON enrollments(course_id);

CREATE INDEX IF NOT EXISTS idx_courses_instructor
ON courses(instructor_id);
