import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { DataProvider } from './context/DataContext';
import DashboardLayout from './components/layout/DashboardLayout';

import Dashboard from './pages/Dashboard';
import Assignments from './pages/Assignments';
import Submissions from './pages/Submissions';
import GradingWorkstation from './pages/GradingWorkstation';
import PlagiarismChecker from './pages/PlagiarismChecker';
import AIDetection from './pages/AIDetection';
import Analytics from './pages/Analytics';
import Gradebook from './pages/Gradebook';
import Settings from './pages/Settings';
import StudentPortal from './pages/StudentPortal';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#0f172a',
                color: '#f8fafc',
                fontSize: '13px',
                fontWeight: 500,
                borderRadius: '12px',
                padding: '10px 16px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#ffffff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#ffffff',
                },
              },
            }}
          />
          <Routes>
            {/* Student Submission Portal (Public Student View) */}
            <Route path="/submit" element={<StudentPortal />} />
            <Route path="/submit/:assignmentId" element={<StudentPortal />} />

            {/* Faculty & Instructor Dashboard */}
            <Route path="/" element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="assignments" element={<Assignments />} />
              <Route path="submissions" element={<Submissions />} />
              <Route path="grading" element={<GradingWorkstation />} />
              <Route path="grading/:id" element={<GradingWorkstation />} />
              <Route path="plagiarism" element={<PlagiarismChecker />} />
              <Route path="plagiarism/:id" element={<PlagiarismChecker />} />
              <Route path="ai-detection" element={<AIDetection />} />
              <Route path="ai-detection/:id" element={<AIDetection />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="gradebook" element={<Gradebook />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </DataProvider>
    </ThemeProvider>
  );
}
