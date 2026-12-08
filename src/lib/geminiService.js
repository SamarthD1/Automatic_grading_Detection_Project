import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

/**
 * Evaluates a student submission against rubric criteria using Google Gemini 1.5 Flash.
 */
export async function evaluateSubmissionWithGemini({
  submissionText,
  assignmentTitle = 'Assignment',
  rubrics = [],
  maxScore = 100,
}) {
  // 1. Try backend serverless route if deployed
  try {
    const res = await fetch('/api/grade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionText, assignmentTitle, rubrics, maxScore }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.evaluation) return data.evaluation;
    }
  } catch (err) {
    // Fall back to direct client-side SDK during local dev
  }

  // 2. Direct client-side SDK fallback
  if (!genAI) {
    throw new Error('Gemini API key is not configured in VITE_GEMINI_API_KEY or server.');
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const rubricDescription = Array.isArray(rubrics) && rubrics.length > 0
    ? rubrics.map(r => `- ${r.name} (Max: ${r.maxScore || r.weight || 20} pts): ${r.description || ''}`).join('\n')
    : '- Content Accuracy (30 pts)\n- Understanding (25 pts)\n- Explanation (20 pts)\n- Examples (15 pts)\n- Formatting & Grammar (10 pts)';

  const prompt = `You are a university professor and academic grading engine evaluating a student submission for: "${assignmentTitle}".

RUBRIC CRITERIA:
${rubricDescription}

TOTAL MAXIMUM MARKS: ${maxScore}

STUDENT SUBMISSION TEXT:
"""
${(submissionText || '').slice(0, 15000)}
"""

Evaluate constructively and respond ONLY with a strictly valid JSON object:
{
  "totalSuggestedScore": number,
  "rubricBreakdown": [
    {
      "criterionName": string,
      "awardedScore": number,
      "maxScore": number,
      "feedback": string
    }
  ],
  "strengths": [string, string],
  "weaknesses": [string, string],
  "suggestions": [string, string, string],
  "aiProbabilityScore": number
}`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);

  if (!jsonMatch) {
    throw new Error('Invalid JSON response returned by AI evaluator.');
  }

  return JSON.parse(jsonMatch[0]);
}

/**
 * Checks academic text for originality and plagiarism matching using Gemini.
 */
export async function checkPlagiarismWithGemini(text) {
  try {
    const res = await fetch('/api/plagiarism', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.analysis) return data.analysis;
    }
  } catch (err) {
    // Fallback below
  }

  if (!genAI) {
    throw new Error('Gemini API key is not configured.');
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `Analyze this student academic text for originality, potential internet/academic sources similarity, and detect formulaic phrases or copied phrasing.

STUDENT TEXT:
"""
${(text || '').slice(0, 10000)}
"""

Respond with a strictly valid JSON object:
{
  "originalityScore": number,
  "similarityScore": number,
  "matchedSectionsCount": number,
  "sourcesMatched": [
    {
      "title": string,
      "sourceType": "Web Source" | "Academic Journal" | "Textbook",
      "matchedSnippet": string,
      "similarityPercentage": number,
      "url": string
    }
  ],
  "academicIntegritySummary": string
}`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);

  if (!jsonMatch) {
    throw new Error('Failed to parse plagiarism response');
  }

  return JSON.parse(jsonMatch[0]);
}

/**
 * Analyzes academic text for AI-generated writing patterns using Gemini.
 */
export async function detectAIContentWithGemini(text) {
  try {
    const res = await fetch('/api/ai-detect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.analysis) return data.analysis;
    }
  } catch (err) {
    // Fallback below
  }

  if (!genAI) {
    throw new Error('Gemini API key is not configured.');
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `Analyze this academic submission text for stylistic indicators of AI-generated writing vs. human authorship (perplexity, burstiness, formulaic transitions, repetitive phrasing). Remember that AI detection is probabilistic, not definitive proof.

STUDENT TEXT:
"""
${(text || '').slice(0, 10000)}
"""

Respond ONLY with a strictly valid JSON object:
{
  "aiProbability": number,
  "sentencePatternConsistency": "Low" | "Moderate" | "High",
  "textPredictability": "Low" | "Moderate" | "High",
  "segments": [
    {
      "text": string,
      "type": "ai" | "mixed" | "human",
      "perplexity": string,
      "burstiness": string,
      "reason": string
    }
  ]
}`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);

  if (!jsonMatch) {
    throw new Error('Failed to parse AI detection response');
  }

  return JSON.parse(jsonMatch[0]);
}
