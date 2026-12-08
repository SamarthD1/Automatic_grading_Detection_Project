import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const { submissionText, assignmentTitle, rubrics, maxScore = 100 } = req.body;

    if (!submissionText) {
      return res.status(400).json({ error: 'submissionText is required' });
    }

    if (!genAI) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const rubricDescription = Array.isArray(rubrics) && rubrics.length > 0
      ? rubrics.map(r => `- ${r.name} (Max: ${r.maxScore || r.weight || 20} pts): ${r.description || ''}`).join('\n')
      : '- Content Accuracy (30 pts)\n- Understanding (25 pts)\n- Explanation (20 pts)\n- Examples (15 pts)\n- Formatting & Grammar (10 pts)';

    const prompt = `You are a university professor and academic grading engine for an advanced university course.
Evaluate the following student submission for the assignment: "${assignmentTitle || 'Academic Assignment'}".

RUBRIC CRITERIA:
${rubricDescription}

TOTAL MAXIMUM MARKS: ${maxScore}

STUDENT SUBMISSION TEXT:
"""
${submissionText.slice(0, 15000)}
"""

Evaluate fairly, constructively, and thoroughly.
Respond ONLY with a valid JSON object strictly matching this schema (do not wrap in markdown quotes if possible, or use standard JSON):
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

    // Clean JSON response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse structured JSON from AI output');
    }

    const parsedEvaluation = JSON.parse(jsonMatch[0]);

    return res.status(200).json({
      success: true,
      evaluation: parsedEvaluation,
    });
  } catch (error) {
    console.error('Grading API error:', error);
    return res.status(500).json({
      error: 'Failed to process AI evaluation',
      details: error.message,
    });
  }
}
