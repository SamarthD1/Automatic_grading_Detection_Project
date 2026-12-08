import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  File,
  X,
  CheckCircle,
  AlertCircle,
  FileText,
  FileCode,
  Image as ImageIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';

const DEFAULT_ACCEPTED = [
  '.pdf',
  '.docx',
  '.txt',
  '.png',
  '.jpg',
  '.jpeg',
  '.java',
  '.py',
  '.cpp',
];

export default function FileUploader({
  accept = DEFAULT_ACCEPTED,
  maxSizeBytes = 25 * 1024 * 1024, // 25 MB default
  onFileUploaded,
  onFileRemoved,
  label = 'Upload reference syllabus or guidelines',
  description = 'Supports PDF, DOCX, TXT, PY, CPP, JAVA, Images up to 25MB',
  multiple = false,
}) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploadingFiles, setUploadingFiles] = useState({});
  const fileInputRef = useRef(null);

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    if (['py', 'java', 'cpp', 'js', 'c', 'cs'].includes(ext)) {
      return <FileCode className="w-5 h-5 text-sky-500 shrink-0" />;
    }
    if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
      return <ImageIcon className="w-5 h-5 text-emerald-500 shrink-0" />;
    }
    return <FileText className="w-5 h-5 text-brand-600 shrink-0" />;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleFiles = (files) => {
    const validFiles = [];

    Array.from(files).forEach((file) => {
      // Validate file size
      if (file.size > maxSizeBytes) {
        toast.error(`"${file.name}" exceeds max allowed size (${formatFileSize(maxSizeBytes)}).`);
        return;
      }

      // Validate file extension
      const fileExt = '.' + file.name.split('.').pop().toLowerCase();
      const isValidExt = accept.some((ext) => ext.toLowerCase() === fileExt);
      if (!isValidExt) {
        toast.error(`"${file.name}" has an unsupported format. Allowed: ${accept.join(', ')}`);
        return;
      }

      validFiles.push(file);
    });

    if (validFiles.length === 0) return;

    // Simulate upload progress
    validFiles.forEach((file) => {
      const fileId = `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      setUploadingFiles((prev) => ({ ...prev, [fileId]: { progress: 15, name: file.name } }));

      let currentProgress = 20;
      const interval = setInterval(() => {
        currentProgress += Math.floor(Math.random() * 25) + 15;
        if (currentProgress >= 100) {
          clearInterval(interval);
          setUploadingFiles((prev) => {
            const next = { ...prev };
            delete next[fileId];
            return next;
          });

          const newFileRecord = {
            id: fileId,
            name: file.name,
            size: file.size,
            sizeFormatted: formatFileSize(file.size),
            uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            rawFile: file,
          };

          setUploadedFiles((prev) => (multiple ? [...prev, newFileRecord] : [newFileRecord]));
          toast.success(`Uploaded "${file.name}" successfully`);
          if (onFileUploaded) onFileUploaded(newFileRecord);
        } else {
          setUploadingFiles((prev) => ({
            ...prev,
            [fileId]: { progress: currentProgress, name: file.name },
          }));
        }
      }, 150);
    });
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleRemove = (fileId) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId));
    toast('File removed', { icon: '🗑️' });
    if (onFileRemoved) onFileRemoved(fileId);
  };

  return (
    <div className="space-y-3">
      {/* Drop Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all duration-150 ${
          dragActive
            ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/30'
            : 'border-slate-300 dark:border-slate-700 hover:border-brand-400 bg-slate-50/50 dark:bg-slate-800/30'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={accept.join(',')}
          onChange={(e) => {
            if (e.target.files) handleFiles(e.target.files);
            e.target.value = ''; // reset so same file can be re-selected
          }}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center pointer-events-none">
          <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-2 shadow-2xs">
            <UploadCloud className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {label}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Click to browse or drag and drop files here
          </p>
          <p className="text-[10px] text-slate-400 mt-1">{description}</p>
        </div>
      </div>

      {/* Uploading progress states */}
      {Object.entries(uploadingFiles).map(([id, item]) => (
        <div
          key={id}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 text-xs"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
              Uploading {item.name}...
            </span>
            <span className="font-semibold text-brand-600">{item.progress}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-brand-600 h-1.5 rounded-full transition-all duration-150"
              style={{ width: `${item.progress}%` }}
            />
          </div>
        </div>
      ))}

      {/* Uploaded File List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          {uploadedFiles.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {getFileIcon(file.name)}
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white truncate">
                    {file.name}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {file.sizeFormatted} • {file.uploadedAt}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCircle className="w-3.5 h-3.5" /> Ready
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(file.id);
                  }}
                  className="p-1 text-slate-400 hover:text-rose-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Remove file"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

