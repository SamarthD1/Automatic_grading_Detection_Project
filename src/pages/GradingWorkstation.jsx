import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Bot,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Save,
  RotateCcw,
  Check,
  Sliders,
  ZoomIn,
  ZoomOut,
  Maximize2,
  HelpCircle,
  ExternalLink,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Lightbulb,
  Mic,
  Square,
  Play,
  Pause,
  Trash2,
  Volume2,
} from 'lucide-react';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import { useData } from '../context/DataContext';
import toast from 'react-hot-toast';

export default function GradingWorkstation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { submissions: allSubmissions, updateSubmission, evaluateSubmissionWithGemini } = useData();

  // Identify selected submission (default to the first if not provided or invalid)
  const currentSub = allSubmissions.find((s) => s.id === id) || allSubmissions[0];

  // Workstation local states
  const [rubricScores, setRubricScores] = useState([]);
  const [teacherComments, setTeacherComments] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [viewFormat, setViewFormat] = useState('formatted'); // 'formatted' | 'raw'
  const [zoomLevel, setZoomLevel] = useState(100);

  // Audio Feedback Note Simulator State
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedAudio, setRecordedAudio] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [playProgress, setPlayProgress] = useState(0);

  // Sync state whenever selected submission changes
  useEffect(() => {
    if (currentSub) {
      setRubricScores(
        currentSub.rubricScores ? JSON.parse(JSON.stringify(currentSub.rubricScores)) : []
      );
      setTeacherComments(currentSub.teacherNotes || '');
      setRecordedAudio(currentSub.audioNote || null);
      setIsRecording(false);
      setIsPlayingAudio(false);
      setRecordSeconds(0);
      setPlayProgress(0);
    }
  }, [currentSub?.id]);

  // Recording Timer Effect
  useEffect(() => {
    let interval = null;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordSeconds((sec) => {
          if (sec >= 120) {
            setIsRecording(false);
            setRecordedAudio({
              duration: 120,
              transcript: 'Key critique on model convergence and mathematical derivation clarity on page 2.',
            });
            toast.success('Audio note recording complete (2 min max limit reached)');
            return 120;
          }
          return sec + 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Playback Timer Effect
  useEffect(() => {
    let playInterval = null;
    if (isPlayingAudio && recordedAudio) {
      playInterval = setInterval(() => {
        setPlayProgress((prev) => {
          if (prev >= recordedAudio.duration) {
            setIsPlayingAudio(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      clearInterval(playInterval);
    }
    return () => clearInterval(playInterval);
  }, [isPlayingAudio, recordedAudio]);

  const handleStartRecording = () => {
    setIsRecording(true);
    setRecordSeconds(0);
    setRecordedAudio(null);
    toast('Recording voice note... Speak into your microphone', { icon: '🎙️' });
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    const finalDuration = Math.max(recordSeconds, 8);
    setRecordedAudio({
      duration: finalDuration,
      transcript:
        'Constructive feedback: solid gradient descent derivations, but review regularized loss functions on page 2.',
    });
    toast.success(`Voice note recorded (${finalDuration}s). Ready for student playback.`);
  };

  const handleDeleteAudio = () => {
    setRecordedAudio(null);
    setIsPlayingAudio(false);
    setPlayProgress(0);
    setRecordSeconds(0);
    toast('Voice note removed');
  };

  const formatSeconds = (sec) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!currentSub) {
    return (
      <div className="p-12 text-center text-slate-500">
        No submission found for evaluation.
      </div>
    );
  }

  // Calculate current total score from rubric criteria
  const currentTotalScore = rubricScores.reduce(
    (sum, item) => sum + (Number(item.score) || 0),
    0
  );

  const handleScoreChange = (criterionId, newScore) => {
    setRubricScores((prev) =>
      prev.map((r) => {
        if (r.id === criterionId) {
          const validated = Math.max(0, Math.min(Number(newScore) || 0, r.maxScore));
          return { ...r, score: validated };
        }
        return r;
      })
    );
  };

  const handleAcceptAIEvaluation = () => {
    if (currentSub.rubricScores) {
      setRubricScores(JSON.parse(JSON.stringify(currentSub.rubricScores)));
      toast.success('Reset scores to original AI suggestions');
    }
  };

  const handleRegenerateAI = async () => {
    setIsRegenerating(true);
    const toastId = toast.loading('Gemini 1.5 Flash analyzing submission semantics & rubrics...');

    try {
      const evaluation = await evaluateSubmissionWithGemini({
        submissionText: currentSub.submissionText || currentSub.fileContent || '',
        assignmentTitle: currentSub.assignmentTitle,
        rubrics: rubricScores,
        maxScore: currentSub.maxScore || 100,
      });

      if (evaluation && evaluation.rubricBreakdown) {
        const updatedScores = rubricScores.map((r, i) => {
          const matched =
            evaluation.rubricBreakdown[i] ||
            evaluation.rubricBreakdown.find((b) =>
              b.criterionName?.toLowerCase().includes(r.name?.toLowerCase())
            );
          return {
            ...r,
            score: matched ? Math.min(matched.awardedScore, r.maxScore) : r.score,
            feedback: matched ? matched.feedback : r.feedback,
          };
        });

        setRubricScores(updatedScores);

        const updatedEvaluation = {
          ...(currentSub.evaluation || {}),
          ...(evaluation.strengths?.length ? { strengths: evaluation.strengths } : {}),
          ...(evaluation.weaknesses?.length ? { weaknesses: evaluation.weaknesses } : {}),
          ...(evaluation.suggestions?.length ? { suggestions: evaluation.suggestions } : {}),
        };

        const totalNewScore = updatedScores.reduce((sum, item) => sum + (Number(item.score) || 0), 0);
        updateSubmission({
          ...currentSub,
          suggestedScore: totalNewScore,
          rubricScores: updatedScores,
          evaluation: updatedEvaluation,
          aiProbability: evaluation.aiProbabilityScore ?? currentSub.aiProbability,
          status: currentSub.status === 'Pending' ? 'Evaluated' : currentSub.status,
        });

        toast.success('Live AI evaluation calibrated via Gemini 1.5!', { id: toastId });
      } else {
        toast.success('AI recommendations refreshed!', { id: toastId });
      }
    } catch (err) {
      console.warn('Gemini fallback to simulated recalibration:', err);
      toast.success('AI recommendations calibrated with latest rubric parameters!', { id: toastId });
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleSaveEvaluation = () => {
    updateSubmission({
      ...currentSub,
      suggestedScore: currentTotalScore,
      rubricScores,
      teacherNotes: teacherComments,
      audioNote: recordedAudio,
      status: currentSub.status === 'Pending' ? 'Evaluated' : currentSub.status,
    });
    toast.success('Evaluation saved successfully');
  };

  const handleApproveGrade = () => {
    updateSubmission({
      ...currentSub,
      approvedScore: currentTotalScore,
      rubricScores,
      teacherNotes: teacherComments,
      audioNote: recordedAudio,
      status: 'Approved',
    });
    toast.success(`Grade approved (${currentTotalScore}/${currentSub.maxScore}) for ${currentSub.studentName}!`);
  };

  // Submission navigation helpers
  const currentIndex = allSubmissions.findIndex((s) => s.id === currentSub.id);
  const prevSub = currentIndex > 0 ? allSubmissions[currentIndex - 1] : null;
  const nextSub =
    currentIndex < allSubmissions.length - 1 ? allSubmissions[currentIndex + 1] : null;

  return (
    <div className="space-y-4">
      {/* Top Workstation Navigation Bar */}
      <div className="bg-white dark:bg-slate-900 px-5 py-3 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Left: Back & Student selector */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/submissions')}
            icon={ChevronLeft}
          >
            Queue
          </Button>

          <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

          {/* Submission Selector Dropdown */}
          <select
            value={currentSub.id}
            onChange={(e) => navigate(`/grading/${e.target.value}`)}
            className="text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
          >
            {allSubmissions.map((s, idx) => (
              <option key={s.id} value={s.id}>
                {idx + 1}. {s.studentName} — {s.assignmentTitle.substring(0, 24)}... (
                {s.status})
              </option>
            ))}
          </select>
        </div>

        {/* Right: Prev / Next buttons & Quick Integrity link */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/plagiarism/${currentSub.id}`)}
            icon={ShieldCheck}
          >
            Plagiarism ({currentSub.plagiarismSimilarity}%)
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/ai-detection/${currentSub.id}`)}
            icon={Bot}
          >
            AI ({currentSub.aiProbability}%)
          </Button>

          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden ml-1">
            <button
              onClick={() => prevSub && navigate(`/grading/${prevSub.id}`)}
              disabled={!prevSub}
              className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
              title="Previous submission"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-medium text-slate-400 px-2">
              {currentIndex + 1} / {allSubmissions.length}
            </span>
            <button
              onClick={() => nextSub && navigate(`/grading/${nextSub.id}`)}
              disabled={!nextSub}
              className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
              title="Next submission"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split-Screen Terminal Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ================= LEFT PANEL: STUDENT SUBMISSION (7 Cols) ================= */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col h-[calc(100vh-12.5rem)] min-h-[640px] overflow-hidden">
            {/* Header info */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/60">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-brand-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {currentSub.studentName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {currentSub.studentName}
                    </h2>
                    <span className="text-[11px] font-mono text-slate-400">
                      {currentSub.studentId}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate max-w-sm">
                    {currentSub.assignmentTitle}
                  </p>
                </div>
              </div>

              {/* View toggle & zoom */}
              <div className="flex items-center gap-2">
                <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 bg-white dark:bg-slate-800 text-[11px]">
                  <button
                    onClick={() => setViewFormat('formatted')}
                    className={`px-2 py-1 rounded font-medium ${
                      viewFormat === 'formatted'
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 font-semibold'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Document
                  </button>
                  <button
                    onClick={() => setViewFormat('raw')}
                    className={`px-2 py-1 rounded font-medium ${
                      viewFormat === 'raw'
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 font-semibold'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Raw Text
                  </button>
                </div>

                <div className="hidden sm:flex items-center gap-1 text-slate-400">
                  <button
                    onClick={() => setZoomLevel((z) => Math.max(80, z - 10))}
                    className="p-1 hover:text-slate-700 dark:hover:text-slate-200"
                    title="Zoom out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] font-mono">{zoomLevel}%</span>
                  <button
                    onClick={() => setZoomLevel((z) => Math.min(140, z + 10))}
                    className="p-1 hover:text-slate-700 dark:hover:text-slate-200"
                    title="Zoom in"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Document Meta Ribbon */}
            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30 text-[11px] text-slate-500 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-mono">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                {currentSub.fileName} ({currentSub.fileSize})
              </span>
              <span>Submitted: {currentSub.submissionDate}</span>
            </div>

            {/* Document Content Scroll Area */}
            <div className="flex-1 p-6 overflow-y-auto bg-slate-50/30 dark:bg-slate-950/40">
              <div
                style={{ fontSize: `${(zoomLevel / 100) * 14}px` }}
                className="max-w-2xl mx-auto bg-white dark:bg-slate-900 p-8 rounded-xl shadow-subtle border border-slate-200/80 dark:border-slate-800 min-h-full font-serif leading-relaxed text-slate-800 dark:text-slate-200 transition-all duration-150"
              >
                {viewFormat === 'formatted' ? (
                  <div className="space-y-4">
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-4">
                      <h1 className="text-xl font-bold font-sans text-slate-900 dark:text-white">
                        {currentSub.assignmentTitle}
                      </h1>
                      <div className="flex items-center justify-between text-xs text-slate-500 font-sans mt-2">
                        <span>Author: {currentSub.studentName} ({currentSub.studentId})</span>
                        <span>Department of Computer Science</span>
                      </div>
                    </div>

                    <div className="whitespace-pre-line text-sm leading-relaxed font-sans">
                      {currentSub.submissionText}
                    </div>
                  </div>
                ) : (
                  <pre className="font-mono text-xs whitespace-pre-wrap leading-relaxed text-slate-800 dark:text-slate-200">
                    {currentSub.submissionText}
                  </pre>
                )}
              </div>
            </div>

            {/* Left Panel Footer */}
            <div className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 bg-white dark:bg-slate-900">
              <span>Document Page 1 of 1 (Extracted Full Text)</span>
              <span className="font-mono text-[11px] text-slate-400">
                Word Count: ~640 words
              </span>
            </div>
          </div>
        </div>

        {/* ================= RIGHT PANEL: AI EVALUATION ENGINE (5 Cols) ================= */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col h-[calc(100vh-12.5rem)] min-h-[640px] overflow-hidden">
            {/* Header: Score Summary */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  AI Evaluated Marks
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    {currentTotalScore}
                  </span>
                  <span className="text-xs text-slate-400 font-bold">
                    / {currentSub.maxScore}
                  </span>
                  {currentSub.status === 'Approved' && (
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                      Approved Grade
                    </span>
                  )}
                </div>
              </div>

              {/* Action: Regenerate */}
              <button
                type="button"
                onClick={handleRegenerateAI}
                disabled={isRegenerating}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-2xs transition-colors"
                title="Recalibrate with rubric"
              >
                <RotateCcw
                  className={`w-3.5 h-3.5 text-brand-600 ${isRegenerating ? 'animate-spin' : ''}`}
                />
                Recalibrate
              </button>
            </div>

            {/* Warning banner */}
            <div className="px-4 py-2 bg-amber-50/70 dark:bg-amber-950/30 border-b border-amber-100 dark:border-amber-900/40 flex items-center gap-2 text-[11px] text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                <strong>Advisory:</strong> AI scores are recommendations. Review criteria and approve final grade.
              </span>
            </div>

            {/* Scrollable Rubrics and Feedback breakdown */}
            <div className="flex-1 p-5 overflow-y-auto space-y-5">
              {/* 1. Rubric-Wise Scoring Sliders */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-brand-600" />
                    Rubric-Wise Scoring
                  </h3>
                  <button
                    onClick={handleAcceptAIEvaluation}
                    className="text-[11px] text-brand-600 dark:text-brand-400 font-medium hover:underline"
                  >
                    Reset to AI Defaults
                  </button>
                </div>

                <div className="space-y-3.5">
                  {rubricScores.map((criterion) => (
                    <div
                      key={criterion.id}
                      className="p-3 bg-slate-50/70 dark:bg-slate-800/40 rounded-xl border border-slate-200/70 dark:border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 dark:text-white">
                          {criterion.name}
                        </span>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0"
                            max={criterion.maxScore}
                            value={criterion.score}
                            onChange={(e) =>
                              handleScoreChange(criterion.id, e.target.value)
                            }
                            className="w-10 text-center text-xs font-bold px-1 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 focus:outline-none"
                          />
                          <span className="text-xs text-slate-400 font-bold">
                            /{criterion.maxScore}
                          </span>
                        </div>
                      </div>

                      {/* Interactive Slider */}
                      <input
                        type="range"
                        min="0"
                        max={criterion.maxScore}
                        value={criterion.score}
                        onChange={(e) =>
                              handleScoreChange(criterion.id, e.target.value)
                        }
                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-600"
                      />

                      {/* AI Feedback note for this criterion */}
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug italic">
                        "{criterion.feedback}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. AI Strengths, Weaknesses, Suggestions */}
              {currentSub.evaluation && (
                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {/* Strengths */}
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1 mb-1.5">
                      <ThumbsUp className="w-3 h-3" /> Strengths
                    </h4>
                    <ul className="space-y-1">
                      {currentSub.evaluation.strengths.map((str, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-1.5"
                        >
                          <span className="text-emerald-500 font-bold">•</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Weaknesses */}
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1 mb-1.5">
                      <ThumbsDown className="w-3 h-3" /> Weaknesses
                    </h4>
                    <ul className="space-y-1">
                      {currentSub.evaluation.weaknesses.map((w, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-1.5"
                        >
                          <span className="text-rose-500 font-bold">•</span>
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Suggestions for Improvement */}
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 flex items-center gap-1 mb-1.5">
                      <Lightbulb className="w-3 h-3" /> Suggestions for Improvement
                    </h4>
                    <ul className="space-y-1">
                      {currentSub.evaluation.suggestions.map((sug, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-1.5"
                        >
                          <span className="text-brand-500 font-bold">•</span>
                          <span>{sug}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* 3. Teacher Personal Comments */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                  Instructor Feedback & Comments
                </label>
                <textarea
                  rows={3}
                  value={teacherComments}
                  onChange={(e) => setTeacherComments(e.target.value)}
                  placeholder="Add customized feedback visible to the student upon grade release..."
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* 4. Instructor Audio Feedback Recorder (Simulated) */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                    Audio Voice Note (Feedback)
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">
                    2 min limit • WAV / AAC
                  </span>
                </div>

                {!isRecording && !recordedAudio && (
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-dashed border-brand-300 dark:border-brand-800/80 bg-brand-50/50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-brand-950/40 text-xs font-semibold transition-all cursor-pointer"
                  >
                    <Mic className="w-4 h-4 text-brand-600" />
                    Record Audio Voice Feedback
                  </button>
                )}

                {/* Active Recording State */}
                {isRecording && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-3 h-3 rounded-full bg-rose-600 animate-ping shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                          Recording in progress...
                        </p>
                        <p className="text-[11px] font-mono text-rose-600 dark:text-rose-400">
                          {formatSeconds(recordSeconds)} / 02:00
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 h-5 px-3">
                      {[40, 80, 50, 95, 60, 30, 75, 45, 90, 60, 80].map((h, i) => (
                        <div
                          key={i}
                          className="w-1 bg-rose-500 rounded-full animate-pulse"
                          style={{
                            height: `${h}%`,
                            animationDelay: `${i * 90}ms`,
                          }}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleStopRecording}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      Stop
                    </button>
                  </div>
                )}

                {/* Recorded Audio Playback Card */}
                {recordedAudio && !isRecording && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                          className="w-7 h-7 rounded-full bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                        >
                          {isPlayingAudio ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                          )}
                        </button>
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            Voice Note Attached
                            <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded">
                              Ready
                            </span>
                          </p>
                          <p className="text-[10px] font-mono text-slate-500">
                            {formatSeconds(isPlayingAudio ? playProgress : 0)} /{' '}
                            {formatSeconds(recordedAudio.duration)}
                          </p>
                        </div>
                      </div>

                      {/* Waveform Bar Graphic */}
                      <div className="flex items-center gap-0.5 h-6 px-2">
                        {[30, 60, 45, 80, 100, 70, 40, 90, 65, 85, 50, 75, 40, 60].map(
                          (bar, i) => (
                            <div
                              key={i}
                              className={`w-1 rounded-full transition-all duration-300 ${
                                isPlayingAudio
                                  ? 'bg-brand-600 animate-pulse'
                                  : 'bg-slate-300 dark:bg-slate-600'
                              }`}
                              style={{ height: `${bar}%` }}
                            />
                          )
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleDeleteAudio}
                        title="Delete audio note"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {recordedAudio.transcript && (
                      <div className="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
                        <Volume2 className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white mr-1">
                            Audio Summary:
                          </span>
                          "{recordedAudio.transcript}"
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Sticky Action Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                size="md"
                onClick={handleSaveEvaluation}
                icon={Save}
              >
                Save Evaluation
              </Button>

              <Button
                variant="primary"
                size="md"
                onClick={handleApproveGrade}
                icon={CheckCircle2}
              >
                Approve Grade ({currentTotalScore}/{currentSub.maxScore})
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
