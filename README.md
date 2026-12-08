# GradeGuard AI — Automated Academic Grading & Plagiarism Detection Engine

**Smarter Grading. Fairer Evaluation.**

🌐 **Live Demo:** [https://automatic-grading-detection-project.vercel.app](https://automatic-grading-detection-project.vercel.app)

GradeGuard AI is an AI-powered academic grading, plagiarism analysis, and AI-content detection platform built for colleges, universities, and educators.

---

## Key Features

- **Faculty Dashboard (`/`)**: KPI cards, assignment performance line charts, submission status breakdown, originality distribution charts, and recent activity feed.
- **Assignments & Rubric Builder (`/assignments`)**: Create and manage assignments with a customizable rubric configurator (validates 100% weight allocation) and one-click student portal link sharing.
- **Submissions Queue (`/submissions`)**: Filterable submission queue by assignment, status, plagiarism risk, and AI probability, with CSV export.
- **AI Grading Workstation (`/grading`)**: Side-by-side student submission viewer and rubric evaluation panel powered by **Google Gemini 1.5 Flash**, complete with editable rubric sliders, strengths/weaknesses analysis, and an instructor audio feedback note recorder.
- **Plagiarism Checker (`/plagiarism`)**: Originality overview, side-by-side text comparison, source classification, and live Gemini semantic originality scanning.
- **AI Content Detection (`/ai-detection`)**: Probabilistic AI-writing pattern analyzer with perplexity/burstiness metrics, sentence-level highlighting, and academic false-positive disclaimers.
- **Analytics & Reports (`/analytics`)**: Grade distribution bell curve, course benchmarks, integrity alert trends, and CSV report export.
- **Digital Gradebook (`/gradebook`)**: Multi-assignment grade registry, GPA/letter-grade calculation, inline grade editing, and student transcript drawer.
- **Student Submission Portal (`/submit` & `/submit/:assignmentId`)**: Public student upload portal supporting file uploads, pasted text/code, rubric previews, academic honor code affirmation, and printable digital submission receipts.
- **Global Command Palette (`⌘K` / `Ctrl+K`)**: Quick navigation across pages, assignments, and student submissions.

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router DOM, Lucide React, Recharts, Framer Motion, React Hot Toast
- **Backend / Serverless**: Vercel Serverless Functions (`/api/grade.js`, `/api/plagiarism.js`, `/api/ai-detect.js`, `/api/submissions.js`, `/api/assignments.js`)
- **Database**: Supabase (PostgreSQL)
- **AI Engine**: Google Gemini 1.5 Flash (`@google/generative-ai`)

---

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_ANON_KEY=your_supabase_publishable_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_key
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

3. **Initialize Supabase schema**:
   Run the SQL in `supabase_schema.sql` inside your Supabase SQL Editor.

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Build for production**:
   ```bash
   npm run build
   ```
