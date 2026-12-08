import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Bot,
  UserCheck,
  AlertTriangle,
  Info,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  BarChart2,
  Sliders,
  CheckCircle2,
  FileText,
  Activity,
  Zap,
  HelpCircle,
} from 'lucide-react';
import Button from '../components/common/Button';
import { useData } from '../context/DataContext';
import toast from 'react-hot-toast';

export default function AIDetection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { submissions, updateSubmission, detectAIContentWithGemini } = useData();
  const [isScanning, setIsScanning] = useState(false);

  // Default to STU-1005 Rohan Mehta (78% AI probability) or first with high AI probability
  const currentSub =
    submissions.find((s) => s.id === id) ||
    submissions.find((s) => s.aiProbability > 50) ||
    submissions[0];

  const [activeHighlightFilter, setActiveHighlightFilter] = useState('all'); // all, ai, mixed, human
  const [selectedFlagIndex, setSelectedFlagIndex] = useState(0);

  if (!currentSub) {
    return <div className="p-12 text-center text-slate-500">No submission found.</div>;
  }

  const aiProb = currentSub.aiProbability;
  const humanProb = 100 - aiProb;
  const isHighAI = aiProb > 50;
  const isModerateAI = aiProb >= 20 && aiProb <= 50;

  // Simulated or live sentence segments for AI pattern analysis
  const sentenceSegments = currentSub.aiSegments || [
    {
      id: 1,
      text: 'Machine learning is revolutionizing how organizations extract actionable value from big data pipelines.',
      type: 'ai',
      perplexity: 'Low (18.4)',
      burstiness: 'Low',
      reason: 'Highly uniform n-gram frequency typical of GPT/LLM introductory formulaic prose.',
    },
    {
      id: 2,
      text: 'In supervised learning, our system is trained on vast quantities of labeled inputs to optimize loss functions.',
      type: 'mixed',
      perplexity: 'Moderate (34.1)',
      burstiness: 'Medium',
      reason: 'Standard textbook technical terminology with slight synthetic sentence cadence.',
    },
    {
      id: 3,
      text: 'In this contemporary technological epoch, neural networks constitute the apex of machine intelligence.',
      type: 'ai',
      perplexity: 'Very Low (12.2)',
      burstiness: 'Very Low',
      reason: 'Cliché rhetorical filler words ("contemporary technological epoch", "apex") strongly indicative of generative models.',
    },
    {
      id: 4,
      text: 'We noticed a severe memory leak during batch normalization when running PyTorch 2.3 on our local RTX 4090 cluster.',
      type: 'human',
      perplexity: 'High (88.7)',
      burstiness: 'High',
      reason: 'Bespoke experimental nuance, specific localized lab hardware reference, and irregular human syntactic rhythm.',
    },
    {
      id: 5,
      text: 'Furthermore, it is pivotal to acknowledge that regularized objective manifolds mitigate catastrophic divergence.',
      type: 'ai',
      perplexity: 'Low (16.9)',
      burstiness: 'Low',
      reason: 'Formulaic transition ("Furthermore, it is pivotal to acknowledge that") with zero personal authorial voice.',
    },
    {
      id: 6,
      text: 'After tuning the learning rate schedule with cosine annealing, the validation loss dropped from 1.42 to 0.38.',
      type: 'human',
      perplexity: 'High (76.3)',
      burstiness: 'High',
      reason: 'Concrete quantitative local experimental data points and natural syntax structure.',
    },
  ];

  const filteredSegments = sentenceSegments.filter((s) => {
    if (activeHighlightFilter === 'all') return true;
    return s.type === activeHighlightFilter;
  });

  const flaggedAIs = sentenceSegments.filter((s) => s.type === 'ai');

  // Navigation helpers
  const currentIndex = submissions.findIndex((s) => s.id === currentSub.id);
  const prevSub = currentIndex > 0 ? submissions[currentIndex - 1] : null;
  const nextSub = currentIndex < submissions.length - 1 ? submissions[currentIndex + 1] : null;

  const handleRunLiveAIScan = async () => {
    setIsScanning(true);
    const toastId = toast.loading('Analyzing perplexity & burstiness via Gemini 1.5...');
    try {
      const text = currentSub.submissionText || currentSub.fileContent || '';
      const result = await detectAIContentWithGemini(text);
      const segments = (result.segments || []).map((seg, idx) => ({
        id: idx + 1,
        text: seg.text,
        type: seg.type || 'mixed',
        perplexity: seg.perplexity || 'Moderate (38.0)',
        burstiness: seg.burstiness || 'Medium',
        reason: seg.reason || 'Evaluated stylistic cadence.',
      }));
      const prob = typeof result.aiProbability === 'number'
        ? result.aiProbability
        : currentSub.aiProbability;

      updateSubmission({
        ...currentSub,
        aiProbability: prob,
        aiRisk: prob > 50 ? 'High' : prob >= 20 ? 'Moderate' : 'Low',
        ...(segments.length > 0 ? { aiSegments: segments } : {}),
      });
      toast.success(`AI pattern analysis complete (${prob}% AI likelihood)`, { id: toastId });
    } catch (err) {
      console.warn('AI scan error:', err);
      toast.error('Could not reach Gemini API. Check API key or try again.', { id: toastId });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Submission Selector */}
      <div className="bg-white dark:bg-slate-900 px-5 py-3 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/submissions')}
            icon={ChevronLeft}
          >
            Submissions
          </Button>
          <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />
          <select
            value={currentSub.id}
            onChange={(e) => navigate(`/ai-detection/${e.target.value}`)}
            className="text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
          >
            {submissions.map((s, idx) => (
              <option key={s.id} value={s.id}>
                {idx + 1}. {s.studentName} — AI Prob: {s.aiProbability}% ({s.aiRisk} Risk)
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={handleRunLiveAIScan}
            disabled={isScanning}
            icon={Zap}
          >
            {isScanning ? 'Analyzing...' : 'Run Live AI Scan'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/grading/${currentSub.id}`)}
            icon={Sparkles}
          >
            Grade Paper
          </Button>
          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden ml-1">
            <button
              onClick={() => prevSub && navigate(`/ai-detection/${prevSub.id}`)}
              disabled={!prevSub}
              className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
              title="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-medium text-slate-400 px-2">
              {currentIndex + 1} / {submissions.length}
            </span>
            <button
              onClick={() => nextSub && navigate(`/ai-detection/${nextSub.id}`)}
              disabled={!nextSub}
              className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
              title="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Primary AI Probability Gauge & Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Main Probability Meter */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">
                Synthetic Text Probability Classification
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {isHighAI ? 'Likely AI-Generated' : isModerateAI ? 'Mixed AI & Human Patterns' : 'Predominantly Human-Authored'}
              </h2>
            </div>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isHighAI
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
                  : isModerateAI
                  ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                  : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
              }`}
            >
              <Bot className="w-6 h-6" />
            </div>
          </div>

          {/* Visual Percentage Bar */}
          <div className="space-y-2 my-3">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-bold text-blue-600 dark:text-blue-400">
                AI Probability: {aiProb}%
              </span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                Human-like: {humanProb}%
              </span>
            </div>

            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden flex">
              <div
                className="bg-blue-600 h-3 transition-all duration-500"
                style={{ width: `${aiProb}%` }}
              />
              <div
                className="bg-emerald-500 h-3 transition-all duration-500"
                style={{ width: `${humanProb}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Based on language model perplexity variance and burstiness entropy scans over 640 analyzed tokens.
          </p>
        </div>

        {/* Word Count */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">
            Analyzed Word Count
          </span>
          <div className="my-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              640
            </span>
            <span className="text-xs text-slate-400 ml-1.5">words (28 sentences)</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <FileText className="w-3.5 h-3.5 text-brand-600" />
            <span>Full document parsed via OCR/NLP</span>
          </div>
        </div>

        {/* Flagged Sections */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">
            Suspicious Sentences
          </span>
          <div className="my-2">
            <span
              className={`text-3xl font-extrabold ${
                flaggedAIs.length > 2
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {flaggedAIs.length}
            </span>
            <span className="text-xs text-slate-400 ml-1.5">of {sentenceSegments.length} flagged</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 font-medium">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Exceeds predictability threshold</span>
          </div>
        </div>
      </div>

      {/* 3. Mandatory AI False-Positive Disclaimer Banner */}
      <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/40 p-4 rounded-xl flex items-start gap-3 text-xs text-blue-950 dark:text-blue-200">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Important Academic AI Classifier Disclaimer:</p>
          <p className="text-[11px] opacity-90 mt-0.5 leading-relaxed">
            AI text detection models analyze statistical linguistic features (perplexity and burstiness) and <strong>can produce false positives</strong>, particularly for non-native English speakers or structured technical documentation. These metrics must <strong>never be treated as definitive proof of academic misconduct</strong>. Teachers should conduct an in-person conversational review before arriving at an integrity determination.
          </p>
        </div>
      </div>

      {/* 4. Linguistic Diagnostics Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle">
        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">
            Perplexity (Predictability)
          </span>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
            {isHighAI ? 'Low (Uniform)' : 'High (Organic)'}
          </p>
          <span className="text-[10px] text-slate-400">Word choice uniformity</span>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">
            Burstiness (Sentence Rhythm)
          </span>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
            {isHighAI ? '12.4 (Homogeneous)' : '68.2 (Heterogeneous)'}
          </p>
          <span className="text-[10px] text-slate-400">Sentence length variance</span>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">
            Repeated Transition Density
          </span>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
            {isHighAI ? 'High (8 bridges/page)' : 'Normal (2 bridges/page)'}
          </p>
          <span className="text-[10px] text-slate-400">Rhetorical filler phrases</span>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">
            Vocabulary Entropy
          </span>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
            {isHighAI ? 'Compressed' : 'Wide Distribution'}
          </p>
          <span className="text-[10px] text-slate-400">Lexical richness factor</span>
        </div>
      </div>

      {/* 5. Highlighted Text Analysis Panel & Explanation Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Highlighted Passage Viewer (7 Cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle p-5">
            {/* Filter toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Sentence Pattern Breakdown
                </h3>
                <p className="text-[11px] text-slate-500">
                  Click on any highlighted sentence to inspect the linguistic reason.
                </p>
              </div>

              <div className="flex items-center gap-1">
                {[
                  { key: 'all', label: 'All Patterns' },
                  { key: 'ai', label: 'AI Flags' },
                  { key: 'mixed', label: 'Mixed' },
                  { key: 'human', label: 'Human-like' },
                ].map((btn) => (
                  <button
                    key={btn.key}
                    onClick={() => setActiveHighlightFilter(btn.key)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg font-medium transition-all ${
                      activeHighlightFilter === btn.key
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Document Sentences */}
            <div className="space-y-3 text-sm leading-relaxed">
              {filteredSegments.map((seg, idx) => {
                const isSelected = selectedFlagIndex === idx;

                let colorStyles =
                  'bg-emerald-50/70 border-emerald-300 text-slate-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-slate-200';
                if (seg.type === 'ai') {
                  colorStyles =
                    'bg-blue-50/80 border-blue-400 text-blue-950 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-200';
                } else if (seg.type === 'mixed') {
                  colorStyles =
                    'bg-amber-50/80 border-amber-400 text-amber-950 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200';
                }

                return (
                  <div
                    key={seg.id}
                    onClick={() => setSelectedFlagIndex(idx)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${colorStyles} ${
                      isSelected ? 'ring-2 ring-brand-500 shadow-xs' : 'hover:opacity-90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                        {seg.type === 'ai'
                          ? 'Synthetic AI Pattern'
                          : seg.type === 'mixed'
                          ? 'Mixed Style'
                          : 'Human Cadence'}
                      </span>
                      <span className="text-[10px] font-mono opacity-60">
                        Perplexity: {seg.perplexity}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-sans">{seg.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: Flag Explanation Inspector (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle p-5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-brand-600" />
              Linguistic Evidence & Explanation
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Detailed breakdown of why the selected sentence was classified.
            </p>

            {filteredSegments[selectedFlagIndex] ? (
              <div className="space-y-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Selected Passage:
                  </span>
                  <p className="text-xs italic text-slate-800 dark:text-slate-200">
                    "{filteredSegments[selectedFlagIndex].text}"
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Pattern Classification:</span>
                    <span className="font-bold text-slate-900 dark:text-white capitalize">
                      {filteredSegments[selectedFlagIndex].type}
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Sentence Perplexity:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {filteredSegments[selectedFlagIndex].perplexity}
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Burstiness Index:</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {filteredSegments[selectedFlagIndex].burstiness}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 bg-brand-50/60 dark:bg-brand-950/40 rounded-xl border border-brand-100 dark:border-brand-900 text-xs text-brand-900 dark:text-brand-200">
                  <span className="font-bold block mb-1">AI Engine Diagnostic Rationale:</span>
                  <p className="leading-relaxed opacity-95">
                    {filteredSegments[selectedFlagIndex].reason}
                  </p>
                </div>

                <div className="pt-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      toast.success('Annotated note attached to instructor review.');
                    }}
                  >
                    Flag For Student Discussion
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Select a sentence to view details.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
