-- =================================================================
-- GradeGuard AI - Supabase Database Schema & Initial Seed Data
-- =================================================================
-- Run this in your Supabase Dashboard: SQL Editor -> "New Query" -> Paste & Run

-- 1. ASSIGNMENTS TABLE
CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  instructions TEXT,
  total_marks INTEGER DEFAULT 100,
  due_date TEXT,
  allowed_formats JSONB DEFAULT '["pdf", "docx", "txt", "py", "cpp"]'::jsonb,
  max_file_size_mb INTEGER DEFAULT 25,
  rubrics JSONB DEFAULT '[]'::jsonb,
  status TEXT DEFAULT 'Active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SUBMISSIONS TABLE
CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  assignment_id TEXT REFERENCES assignments(id) ON DELETE CASCADE,
  assignment_title TEXT,
  student_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_email TEXT,
  submission_date TEXT,
  file_name TEXT,
  file_url TEXT,
  file_content TEXT,
  suggested_score NUMERIC,
  approved_score NUMERIC,
  max_score INTEGER DEFAULT 100,
  plagiarism_similarity NUMERIC DEFAULT 0,
  ai_probability NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'Pending',
  rubric_scores JSONB DEFAULT '[]'::jsonb,
  evaluation JSONB DEFAULT '{}'::jsonb,
  teacher_notes TEXT,
  audio_note JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. GRADEBOOK RECORDS TABLE
CREATE TABLE IF NOT EXISTS gradebook_records (
  student_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  department TEXT,
  grades JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. FACULTY SETTINGS TABLE
CREATE TABLE IF NOT EXISTS faculty_settings (
  id TEXT PRIMARY KEY DEFAULT 'default_faculty',
  full_name TEXT DEFAULT 'Prof. David Miller',
  email TEXT DEFAULT 'd.miller@stanford.edu',
  academic_title TEXT DEFAULT 'Associate Professor of Computer Science',
  department TEXT DEFAULT 'Computer Science Department',
  institution TEXT DEFAULT 'Stanford University',
  bio TEXT,
  academic_term TEXT DEFAULT 'Fall 2026',
  lms_integration TEXT DEFAULT 'Canvas LMS',
  config JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS) but allow anon access for MVP
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE gradebook_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public full access to assignments" ON assignments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public full access to submissions" ON submissions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public full access to gradebook" ON gradebook_records FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public full access to settings" ON faculty_settings FOR ALL USING (true) WITH CHECK (true);

-- =================================================================
-- SEED INITIAL DATA (Matches your Stanford Course demo data)
-- =================================================================

INSERT INTO assignments (id, title, subject, description, instructions, total_marks, due_date, status, rubrics)
VALUES
(
  'ASN-2024-01',
  'Deep Learning: Gradient Descent & Regularization Mechanisms',
  'CS-229: Machine Learning',
  'Derive batch gradient descent, stochastic gradient descent, and cross-entropy loss with L2 regularization.',
  'Submit mathematical proofs and Python validation scripts.',
  100,
  '2026-11-20',
  'Active',
  '[
    {"id": "r1", "name": "Content Accuracy & Mathematical Rigor", "weight": 30, "maxScore": 30, "description": "Correct derivations of gradients and matrix formulations."},
    {"id": "r2", "name": "Understanding & Conceptual Depth", "weight": 25, "maxScore": 25, "description": "Comprehension of convex vs non-convex surfaces."},
    {"id": "r3", "name": "Explanation & Deductive Structure", "weight": 20, "maxScore": 20, "description": "Logical transitions and explanatory rigor."},
    {"id": "r4", "name": "Real-World Empirical Validation", "weight": 15, "maxScore": 15, "description": "Loss curves on benchmark MNIST/CIFAR datasets."},
    {"id": "r5", "name": "Grammar, Citations & IEEE Formatting", "weight": 10, "maxScore": 10, "description": "Proper citations, code clean style, and LaTeX layout."}
  ]'::jsonb
),
(
  'ASN-2024-02',
  'Byzantine Fault Tolerance & Raft Consensus Analysis',
  'CS-244B: Distributed Systems',
  'Analyze leader election, log replication, and safety guarantees in partitioned networks.',
  'Implement Raft heartbeat simulation in Python or Go.',
  100,
  '2026-11-24',
  'Grading',
  '[
    {"id": "r1", "name": "Consensus Proof Correctness", "weight": 35, "maxScore": 35, "description": "Safety invariance under term transitions."},
    {"id": "r2", "name": "Network Partition Recovery", "weight": 30, "maxScore": 30, "description": "Handling split votes and stale leader reconnection."},
    {"id": "r3", "name": "Simulation Benchmark", "weight": 20, "maxScore": 20, "description": "Empirical latency measurements under dropped packets."},
    {"id": "r4", "name": "Documentation & Code Quality", "weight": 15, "maxScore": 15, "description": "Clean modular implementation."}
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO faculty_settings (id, full_name, email, academic_title, department, institution, lms_integration)
VALUES ('default_faculty', 'Prof. David Miller', 'd.miller@stanford.edu', 'Associate Professor of Computer Science', 'Computer Science Department', 'Stanford University', 'Canvas LMS')
ON CONFLICT (id) DO NOTHING;
