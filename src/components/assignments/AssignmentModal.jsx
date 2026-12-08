import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import FileUploader from '../common/FileUploader';
import RubricConfigurator from './RubricConfigurator';
import toast from 'react-hot-toast';

const AVAILABLE_FORMATS = ['PDF', 'DOCX', 'TXT', 'PY', 'JAVA', 'CPP', 'PNG', 'JPG'];

export default function AssignmentModal({
  isOpen,
  onClose,
  onSave,
  initialData = null,
}) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('CS-229: Machine Learning');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [totalMarks, setTotalMarks] = useState(100);
  const [dueDate, setDueDate] = useState('');
  const [allowedFormats, setAllowedFormats] = useState(['PDF', 'DOCX']);
  const [maxFileSize, setMaxFileSize] = useState('25MB');
  const [referenceFiles, setReferenceFiles] = useState([]);
  const [rubrics, setRubrics] = useState([]);
  const [isRubricValid, setIsRubricValid] = useState(true);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setSubject(initialData.subject || 'CS-229: Machine Learning');
      setDescription(initialData.description || '');
      setInstructions(initialData.instructions || '');
      setTotalMarks(initialData.totalMarks || 100);
      setDueDate(initialData.dueDate || '');
      setAllowedFormats(initialData.allowedFormats || ['PDF', 'DOCX']);
      setMaxFileSize(initialData.maxFileSize || '25MB');
      setRubrics(initialData.rubrics || []);
      setIsRubricValid(true);
    } else {
      // Default empty new assignment
      setTitle('');
      setSubject('CS-229: Machine Learning');
      setDescription('');
      setInstructions('');
      setTotalMarks(100);
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 14);
      setDueDate(defaultDate.toISOString().split('T')[0]);
      setAllowedFormats(['PDF', 'DOCX']);
      setMaxFileSize('25MB');
      setReferenceFiles([]);
      setRubrics([
        { id: 'r1', name: 'Content Accuracy & Rigor', weight: 30, description: 'Soundness of technical arguments and proofs.' },
        { id: 'r2', name: 'Understanding & Depth', weight: 25, description: 'Nuance in trade-offs and complexity analysis.' },
        { id: 'r3', name: 'Explanation & Structure', weight: 20, description: 'Flow of arguments and analytical transitions.' },
        { id: 'r4', name: 'Examples & Case Studies', weight: 15, description: 'Practical implementations and benchmarks.' },
        { id: 'r5', name: 'Grammar & Presentation', weight: 10, description: 'Formatting standards, IEEE citations, and mechanics.' },
      ]);
      setIsRubricValid(true);
    }
  }, [initialData, isOpen]);

  const toggleFormat = (fmt) => {
    if (allowedFormats.includes(fmt)) {
      if (allowedFormats.length <= 1) {
        toast.error('Select at least one allowed file format.');
        return;
      }
      setAllowedFormats(allowedFormats.filter((f) => f !== fmt));
    } else {
      setAllowedFormats([...allowedFormats, fmt]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Assignment title is required');
      return;
    }

    if (!isRubricValid) {
      toast.error('Rubric criteria weights must sum up to exactly 100%');
      return;
    }

    const payload = {
      id: initialData?.id || `ASN-${Date.now()}`,
      title,
      subject,
      description,
      instructions,
      totalMarks: Number(totalMarks),
      dueDate,
      allowedFormats,
      maxFileSize,
      referenceFiles,
      rubrics,
      studentCount: initialData?.studentCount || 60,
      submittedCount: initialData?.submittedCount || 0,
      status: initialData?.status || 'Active',
    };

    onSave(payload);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Assignment' : 'Create New Assignment'}
      subtitle="Configure assignment parameters, submission policies, and AI rubric weights."
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Info */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Assignment Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Distributed Consensus Protocols: Raft State Machine"
              className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Course / Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="CS-229: Machine Learning">CS-229: Machine Learning</option>
                <option value="CS-244B: Distributed Computing">CS-244B: Distributed Computing</option>
                <option value="CS-231N: Deep Learning for Vision">CS-231N: Deep Learning for Vision</option>
                <option value="CS-140: Operating Systems">CS-140: Operating Systems</option>
                <option value="CS-224N: Natural Language Processing">CS-224N: Natural Language Processing</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Total Marks
              </label>
              <input
                type="number"
                min="10"
                max="500"
                value={totalMarks}
                onChange={(e) => setTotalMarks(Number(e.target.value))}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Submission Due Date
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description & Objectives
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline the main academic goals of this assignment..."
              className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Student Instructions & Formatting Expectations
            </label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. 1500-2500 words, cite 3 peer-reviewed sources, submit source code with unit tests..."
              className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {/* File Format Constraints */}
        <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Allowed File Formats
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Select acceptable extension types for student uploads.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500">Max size:</span>
              <select
                value={maxFileSize}
                onChange={(e) => setMaxFileSize(e.target.value)}
                className="text-xs px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              >
                <option value="10MB">10 MB</option>
                <option value="20MB">20 MB</option>
                <option value="25MB">25 MB</option>
                <option value="50MB">50 MB</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {AVAILABLE_FORMATS.map((fmt) => {
              const isSelected = allowedFormats.includes(fmt);
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => toggleFormat(fmt)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-brand-600 text-white shadow-2xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  .{fmt.toLowerCase()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reference Materials Uploader */}
        <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <label className="block text-xs font-semibold text-slate-900 dark:text-white">
            Attach Reference Materials (Optional)
          </label>
          <FileUploader
            label="Upload Assignment Brief or Rubric Guidelines"
            description="PDF, DOCX, or Code templates used by the AI grading engine for grounding"
            multiple={true}
            onFileUploaded={(file) => setReferenceFiles((prev) => [...prev, file])}
            onFileRemoved={(fileId) => setReferenceFiles((prev) => prev.filter((f) => f.id !== fileId))}
          />
        </div>

        {/* Rubric Configurator */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <RubricConfigurator
            rubrics={rubrics}
            totalMarks={totalMarks}
            onChange={(updated, valid) => {
              setRubrics(updated);
              setIsRubricValid(valid);
            }}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={!isRubricValid}>
            {initialData ? 'Save Changes' : 'Publish Assignment'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

