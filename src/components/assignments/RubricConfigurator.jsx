import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import Button from '../common/Button';
import toast from 'react-hot-toast';

const PRESETS = {
  academicPaper: [
    { id: '1', name: 'Content Accuracy & Rigor', weight: 30, description: 'Mathematical correctness and conceptual precision.' },
    { id: '2', name: 'Understanding & Depth', weight: 25, description: 'Comprehension of fundamental trade-offs.' },
    { id: '3', name: 'Explanation & Logic Structure', weight: 20, description: 'Flow of arguments and clarity of transitions.' },
    { id: '4', name: 'Real-World Examples & Evidence', weight: 15, description: 'Industry case studies or experimental validation.' },
    { id: '5', name: 'Grammar, Citations & Formatting', weight: 10, description: 'IEEE/ACM adherence and grammatical accuracy.' },
  ],
  codeProject: [
    { id: '1', name: 'Algorithmic Correctness & Logic', weight: 40, description: 'Passes test cases and handles boundary edge cases.' },
    { id: '2', name: 'System Architecture & Modularity', weight: 25, description: 'Clean class design, separation of concerns, and clean APIs.' },
    { id: '3', name: 'Performance & Time Complexity', weight: 15, description: 'Optimal asymptotic complexity and memory footprint.' },
    { id: '4', name: 'Documentation & Test Suite', weight: 10, description: 'Unit test coverage, README, and inline docstrings.' },
    { id: '5', name: 'Code Style & Formatting Standards', weight: 10, description: 'PEP8/Google style guidelines and clean conventions.' },
  ],
  shortAnswer: [
    { id: '1', name: 'Direct Answer Correctness', weight: 50, description: 'Accurate resolution to the primary prompt.' },
    { id: '2', name: 'Justification & Supporting Reasoning', weight: 35, description: 'Concise logical defense of the answer.' },
    { id: '3', name: 'Clarity & Conciseness', weight: 15, description: 'Directness with zero superfluous filler text.' },
  ],
};

export default function RubricConfigurator({
  rubrics = [],
  onChange,
  totalMarks = 100,
}) {
  const [items, setItems] = useState(() => {
    if (rubrics && rubrics.length > 0) return rubrics;
    return PRESETS.academicPaper;
  });

  const totalWeight = items.reduce((acc, curr) => acc + (Number(curr.weight) || 0), 0);
  const isValid = totalWeight === 100;

  const updateItem = (id, field, value) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    );
    setItems(updated);
    if (onChange) onChange(updated, totalWeight === 100);
  };

  const addItem = () => {
    const remaining = Math.max(0, 100 - totalWeight);
    const newItem = {
      id: `rubric-${Date.now()}`,
      name: 'New Evaluation Criterion',
      weight: remaining > 0 ? remaining : 10,
      description: 'Define specific expectations and scoring standards for students.',
    };
    const updated = [...items, newItem];
    setItems(updated);
    if (onChange) onChange(updated, false);
  };

  const removeItem = (id) => {
    if (items.length <= 1) {
      toast.error('An assignment rubric must have at least one criterion.');
      return;
    }
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    if (onChange) onChange(updated, false);
  };

  const applyPreset = (presetKey) => {
    const preset = PRESETS[presetKey];
    if (preset) {
      setItems(preset);
      if (onChange) onChange(preset, true);
      toast.success('Applied rubric preset template');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Quick Preset Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
        <div>
          <span className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-brand-600" />
            Evaluation Rubric Configurator
          </span>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Define weighted grading criteria. Total weight must sum to 100%.
          </p>
        </div>

        {/* Preset Buttons */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-slate-400 font-medium">Presets:</span>
          <button
            type="button"
            onClick={() => applyPreset('academicPaper')}
            className="text-[11px] px-2 py-1 rounded bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:border-brand-500 font-medium"
          >
            Research Paper
          </button>
          <button
            type="button"
            onClick={() => applyPreset('codeProject')}
            className="text-[11px] px-2 py-1 rounded bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:border-brand-500 font-medium"
          >
            Software Code
          </button>
        </div>
      </div>

      {/* Weight Summary & Progress Indicator */}
      <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 dark:text-white">
              Cumulative Weight:
            </span>
            <span
              className={`font-bold px-2 py-0.5 rounded text-xs ${
                isValid
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              {totalWeight}% / 100%
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {isValid ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" /> Validated (100%)
              </span>
            ) : (
              <span className="text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1 text-[11px]">
                <AlertTriangle className="w-3.5 h-3.5" /> Must equal 100% (
                {totalWeight > 100 ? `-${totalWeight - 100}%` : `+${100 - totalWeight}%`} needed)
              </span>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden flex">
          <div
            className={`h-2 transition-all duration-200 ${
              totalWeight === 100
                ? 'bg-emerald-500'
                : totalWeight > 100
                ? 'bg-rose-500'
                : 'bg-amber-500'
            }`}
            style={{ width: `${Math.min(totalWeight, 100)}%` }}
          />
        </div>
      </div>

      {/* Rubric Criteria Items */}
      <div className="space-y-2.5">
        {items.map((criterion, index) => {
          const pointsCalculated = Math.round((Number(criterion.weight) / 100) * totalMarks);

          return (
            <div
              key={criterion.id}
              className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 hover:border-slate-300 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-bold text-[11px] shrink-0">
                  {index + 1}
                </span>

                {/* Criterion Title */}
                <input
                  type="text"
                  value={criterion.name}
                  onChange={(e) => updateItem(criterion.id, 'name', e.target.value)}
                  placeholder="Criterion title"
                  className="flex-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />

                {/* Weight Percentage & Calculated Points */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 bg-white dark:bg-slate-800">
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={criterion.weight}
                      onChange={(e) => updateItem(criterion.id, 'weight', Number(e.target.value))}
                      className="w-10 text-xs font-bold text-right text-brand-600 dark:text-brand-400 bg-transparent focus:outline-none"
                    />
                    <span className="text-[11px] text-slate-400 ml-0.5">%</span>
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono w-14 text-center">
                    ({pointsCalculated} pts)
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(criterion.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Delete criterion"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Criterion Description / Scoring Guideline */}
              <input
                type="text"
                value={criterion.description}
                onChange={(e) => updateItem(criterion.id, 'description', e.target.value)}
                placeholder="Scoring guideline and expectations for the AI grading engine..."
                className="w-full text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/50 text-slate-600 dark:text-slate-400 focus:outline-none focus:border-slate-300"
              />
            </div>
          );
        })}
      </div>

      {/* Add Criterion Button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={addItem}
        icon={Plus}
        className="w-full border-dashed"
      >
        Add Rubric Criterion
      </Button>
    </div>
  );
}

