import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckCircle2,
  FileText,
  Search,
  BookOpen,
  Globe,
  Code,
  Users,
  Info,
  Sparkles,
} from 'lucide-react';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import { useData } from '../context/DataContext';
import toast from 'react-hot-toast';

export default function PlagiarismChecker() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { submissions, updateSubmission, checkPlagiarismWithGemini } = useData();
  const [isScanning, setIsScanning] = useState(false);

  // Selected submission (default to the third one, STU-1005 Rohan Mehta, or first with high/moderate match if id not given)
  const currentSub =
    submissions.find((s) => s.id === id) ||
    submissions.find((s) => s.plagiarismSimilarity > 20) ||
    submissions[0];

  const [sourceFilter, setSourceFilter] = useState('All'); // All, Web, Academic, Peer, Code
  const [selectedMatchId, setSelectedMatchId] = useState(null);
  const [matchedSources, setMatchedSources] = useState([]);

  useEffect(() => {
    if (currentSub) {
      const sources = currentSub.matchedSources || [];
      setMatchedSources(sources);
      if (sources.length > 0) {
        setSelectedMatchId(sources[0].id);
      } else {
        setSelectedMatchId(null);
      }
    }
  }, [currentSub?.id]);

  if (!currentSub) {
    return <div className="p-12 text-center text-slate-500">No submission found.</div>;
  }

  const similarityScore = currentSub.plagiarismSimilarity;
  const originalityScore = 100 - similarityScore;
  const highSimilaritySections = matchedSources.filter((s) => s.similarity > 10).length;

  const handleUpdateStatus = (sourceId, newStatus) => {
    const updated = matchedSources.map((s) =>
      s.id === sourceId ? { ...s, status: newStatus } : s
    );
    setMatchedSources(updated);

    updateSubmission({ ...currentSub, matchedSources: updated });
    toast.success(`Match classified as "${newStatus}"`);
  };

  const handleRunLiveScan = async () => {
    setIsScanning(true);
    const toastId = toast.loading('Running Gemini semantic plagiarism & originality check...');
    try {
      const text = currentSub.submissionText || currentSub.fileContent || '';
      const result = await checkPlagiarismWithGemini(text);
      const formattedSources = (result.sourcesMatched || []).map((src, idx) => ({
        id: `src-live-${Date.now()}-${idx}`,
        title: src.title || 'Matched Reference',
        author: src.sourceType || 'Web Source',
        type: src.sourceType || 'Web Source',
        similarity: src.similarityPercentage || 5,
        flaggedSnippet: src.matchedSnippet || '',
        url: src.url || 'https://scholar.google.com',
        status: 'Requires investigation',
      }));

      setMatchedSources(formattedSources);
      if (formattedSources.length > 0) setSelectedMatchId(formattedSources[0].id);

      const newSim = typeof result.similarityScore === 'number'
        ? result.similarityScore
        : currentSub.plagiarismSimilarity;

      updateSubmission({
        ...currentSub,
        plagiarismSimilarity: newSim,
        plagiarismRisk: newSim > 25 ? 'High' : newSim >= 10 ? 'Moderate' : 'Low',
        matchedSources: formattedSources,
      });
      toast.success(`Originality scan complete (${100 - newSim}% original)`, { id: toastId });
    } catch (err) {
      console.warn('Plagiarism scan error:', err);
      toast.error('Could not reach Gemini API. Check API key or try again.', { id: toastId });
    } finally {
      setIsScanning(false);
    }
  };

  const filteredSources = matchedSources.filter((s) => {
    if (sourceFilter === 'All') return true;
    if (sourceFilter === 'Web') return s.type.includes('Web') || s.type.includes('Article');
    if (sourceFilter === 'Academic') return s.type.includes('Paper') || s.type.includes('Preprint') || s.type.includes('Textbook');
    if (sourceFilter === 'Code') return s.type.includes('Code');
    if (sourceFilter === 'Peer') return s.type.includes('Peer');
    return true;
  });

  const selectedSource = matchedSources.find((s) => s.id === selectedMatchId) || matchedSources[0];

  // Navigation helpers
  const currentIndex = submissions.findIndex((s) => s.id === currentSub.id);
  const prevSub = currentIndex > 0 ? submissions[currentIndex - 1] : null;
  const nextSub = currentIndex < submissions.length - 1 ? submissions[currentIndex + 1] : null;

  return (
    <div className="space-y-6">
      {/* 1. Top Submissions Switcher Bar */}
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
            onChange={(e) => navigate(`/plagiarism/${e.target.value}`)}
            className="text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
          >
            {submissions.map((s, idx) => (
              <option key={s.id} value={s.id}>
                {idx + 1}. {s.studentName} — Match: {s.plagiarismSimilarity}% ({s.plagiarismRisk} Risk)
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={handleRunLiveScan}
            disabled={isScanning}
            icon={Search}
          >
            {isScanning ? 'Scanning...' : 'Run Live Scan'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/grading/${currentSub.id}`)}
            icon={Sparkles}
          >
            Grade Submission
          </Button>
          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden ml-1">
            <button
              onClick={() => prevSub && navigate(`/plagiarism/${prevSub.id}`)}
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
              onClick={() => nextSub && navigate(`/plagiarism/${nextSub.id}`)}
              disabled={!nextSub}
              className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
              title="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Originality Overview KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Originality Score */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle">
          <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">
            Originality Score
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-extrabold ${
                originalityScore >= 85
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : originalityScore >= 70
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {originalityScore}%
            </span>
            <span className="text-xs text-slate-400">original text</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 mt-2.5 overflow-hidden">
            <div
              className={`h-1.5 rounded-full ${
                originalityScore >= 85
                  ? 'bg-emerald-500'
                  : originalityScore >= 70
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${originalityScore}%` }}
            />
          </div>
        </div>

        {/* Similarity Score */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle">
          <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">
            Similarity Index
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-extrabold ${
                similarityScore > 25
                  ? 'text-rose-600 dark:text-rose-400'
                  : similarityScore >= 10
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {similarityScore}%
            </span>
            <span className="text-xs text-slate-400">text overlap</span>
          </div>
          <span
            className={`inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
              similarityScore > 25
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                : similarityScore >= 10
                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
            }`}
          >
            {similarityScore > 25 ? 'High Risk' : similarityScore >= 10 ? 'Moderate Risk' : 'Low Risk'}
          </span>
        </div>

        {/* Sources Matched */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle">
          <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">
            Sources Cross-Checked
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {matchedSources.length}
            </span>
            <span className="text-xs text-slate-400">matching references</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 truncate">
            Web, arXiv & code indexes
          </p>
        </div>

        {/* High Similarity Sections */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle">
          <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">
            Critical Paragraph Flags
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-extrabold ${
                highSimilaritySections > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {highSimilaritySections}
            </span>
            <span className="text-xs text-slate-400">flagged blocks</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 truncate">
            &gt;10% individual source match
          </p>
        </div>
      </div>

      {/* 3. Mandatory Academic Integrity Disclaimer */}
      <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40 p-4 rounded-xl flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Important Academic Integrity Notice:</p>
          <p className="text-[11px] opacity-90 mt-0.5 leading-relaxed">
            Similarity scores represent mathematical matching text percentages against web archives, indexed academic publications, and student repositories. A high match percentage is <strong>not definitive proof of intentional plagiarism</strong> (e.g. common domain formulas, quotes, or standardized citations). Instructors must conduct an independent academic review before taking formal disciplinary action.
          </p>
        </div>
      </div>

      {/* 4. Side-By-Side Comparison Section */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Document Comparison Inspector
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Side-by-side inspection between student submitted passages and matched external source text.
            </p>
          </div>
          {selectedSource && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Active Source:</span>
              <span className="font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/60 px-2 py-0.5 rounded truncate max-w-xs">
                {selectedSource.title} ({selectedSource.similarity}%)
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* LEFT: Student Submitted Text */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col h-[460px] overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-600" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Student Submission ({currentSub.studentName})
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                {currentSub.fileName}
              </span>
            </div>

            <div className="p-5 overflow-y-auto text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 font-sans space-y-3">
              <p className="text-[11px] text-slate-400 font-mono mb-2">
                [Highlighted phrases match external sources in repository]
              </p>

              {matchedSources.length > 0 ? (
                <div>
                  <p className="mb-3">
                    Machine learning is revolutionizing how organizations extract actionable value from big data pipelines. In supervised learning, our system is trained on vast quantities of labeled inputs.
                  </p>
                  {/* Flagged matched excerpt */}
                  <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border-l-4 border-rose-500 rounded-r-xl my-2 text-rose-950 dark:text-rose-200 font-medium">
                    <span className="text-[10px] uppercase font-bold text-rose-600 tracking-wider block mb-1">
                      Matched Paragraph ({selectedSource?.similarity || 14}% match with {selectedSource?.type || 'Source'}):
                    </span>
                    "{selectedSource?.flaggedSnippet || 'In this contemporary technological epoch, neural networks constitute the apex of machine intelligence...'}"
                  </div>
                  <p className="mt-3">
                    Adaptive learning rate schedules, including AdamW with decoupled weight decay, mitigate vanishing gradient oscillations in non-convex multi-layer manifolds.
                  </p>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <p className="font-semibold text-slate-700 dark:text-slate-300">
                    High Originality Detected
                  </p>
                  <p className="text-xs">
                    No significant text overlap found across web or academic databases.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Matched Original Source Text */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col h-[460px] overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-brand-600" />
                <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-xs">
                  {selectedSource ? selectedSource.title : 'Matched Source Reference'}
                </span>
              </div>
              {selectedSource && (
                <a
                  href={selectedSource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
                >
                  Source Link <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="p-5 overflow-y-auto text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 font-sans space-y-3">
              {selectedSource ? (
                <>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <p>
                      <strong>Author/Publisher:</strong> {selectedSource.author}
                    </p>
                    <p className="mt-0.5">
                      <strong>Source Type:</strong> {selectedSource.type} •{' '}
                      <strong>Similarity Weight:</strong> {selectedSource.similarity}%
                    </p>
                  </div>

                  <div className="p-3.5 bg-blue-50/80 dark:bg-blue-950/40 border-l-4 border-brand-500 rounded-r-xl text-blue-950 dark:text-blue-200 font-medium">
                    <span className="text-[10px] uppercase font-bold text-brand-600 tracking-wider block mb-1">
                      Matched Source Paragraph Excerpt:
                    </span>
                    "{selectedSource.flaggedSnippet}"
                  </div>

                  <p className="text-xs text-slate-500 italic">
                    Original context: "{selectedSource.title} explores formal algorithmic definitions and supervised learning pipelines."
                  </p>
                </>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <p>Select a source from the list below to inspect matched context.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Matched Sources Catalog & Calibration Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Matched Sources & Citation Classifications ({filteredSources.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Filter by repository type and classify matches to calibrate the originality score.
            </p>
          </div>

          {/* Source Type Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {['All', 'Web', 'Academic', 'Peer', 'Code'].map((tab) => (
              <button
                key={tab}
                onClick={() => setSourceFilter(tab)}
                className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  sourceFilter === tab
                    ? 'bg-brand-600 text-white shadow-2xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {tab} Sources
              </button>
            ))}
          </div>
        </div>

        {/* Source Cards */}
        {filteredSources.length > 0 ? (
          <div className="space-y-3">
            {filteredSources.map((source) => {
              const isSelected = selectedSource?.id === source.id;

              return (
                <div
                  key={source.id}
                  onClick={() => setSelectedMatchId(source.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isSelected
                      ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/20 shadow-xs'
                      : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {source.title}
                      </span>
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded font-medium">
                        {source.type}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          source.similarity > 20
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {source.similarity}% Match
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 italic">
                      "{source.flaggedSnippet}"
                    </p>

                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-400">
                      <span>Author: {source.author}</span>
                      <span>•</span>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
                      >
                        View Source <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  {/* Calibration classification actions */}
                  <div
                    className="flex flex-wrap items-center gap-1.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-[11px] text-slate-400 mr-1 hidden sm:inline">
                      Mark as:
                    </span>
                    {[
                      { key: 'Relevant match', color: 'hover:bg-rose-50 text-rose-700 border-rose-200' },
                      { key: 'Common phrase', color: 'hover:bg-amber-50 text-amber-700 border-amber-200' },
                      { key: 'Properly cited', color: 'hover:bg-emerald-50 text-emerald-700 border-emerald-200' },
                      { key: 'Requires investigation', color: 'hover:bg-blue-50 text-blue-700 border-blue-200' },
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        onClick={() => handleUpdateStatus(source.id, opt.key)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-all ${
                          source.status === opt.key
                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold border-transparent'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-500'
                        }`}
                      >
                        {opt.key}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-400 text-xs">
            No matched sources in this category.
          </div>
        )}
      </div>
    </div>
  );
}
