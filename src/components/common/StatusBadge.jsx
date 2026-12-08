import React from 'react';
import {
  Clock,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Send,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';

const statusConfig = {
  // Review Statuses
  Pending: {
    label: 'Pending',
    icon: Clock,
    classes: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  },
  Processing: {
    label: 'Processing',
    icon: Loader2,
    spin: true,
    classes: 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60',
  },
  Evaluated: {
    label: 'Evaluated',
    icon: FileCheck,
    classes: 'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60',
  },
  'Needs Review': {
    label: 'Needs Review',
    icon: AlertTriangle,
    classes: 'bg-orange-50 text-orange-700 border-orange-200/80 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800/60',
  },
  Approved: {
    label: 'Approved',
    icon: CheckCircle2,
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  },
  Published: {
    label: 'Published',
    icon: Send,
    classes: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  },
  // Integrity Statuses
  Low: {
    label: 'Low Risk',
    icon: ShieldCheck,
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  },
  Moderate: {
    label: 'Moderate Risk',
    icon: AlertTriangle,
    classes: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  },
  High: {
    label: 'High Risk',
    icon: ShieldAlert,
    classes: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
  },
};

export default function StatusBadge({ status, size = 'md', className = '' }) {
  const config = statusConfig[status] || {
    label: status,
    classes: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2',
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border shadow-2xs ${sizeClasses[size]} ${config.classes} ${className}`}
    >
      {Icon && (
        <Icon
          className={`w-3.5 h-3.5 shrink-0 ${config.spin ? 'animate-spin' : ''}`}
        />
      )}
      {config.label}
    </span>
  );
}

