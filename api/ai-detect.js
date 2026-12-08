import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export default async function handler(req, res) {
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
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text to analyze is required' });
    }

    if (!genAI) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Analyze this academic submission text for stylistic indicators of AI-generated writing vs. human authorship (perplexity, burstiness, formulaic transitions, repetitive phrasing). Remember that AI detection is probabilistic, not definitive proof.

STUDENT TEXT:
"""
${text.slice(0, 10000)}
"""

Respond ONLY with a strictly valid JSON object:
{
  "aiProbability": number (0 to 100),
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
      throw new Error('Failed to parse JSON from AI output');
    }

    const parsedResult = JSON.parse(jsonMatch[0]);

    return res.status(200).json({
      success: true,
      analysis: parsedResult,
    });
  } catch (error) {
    console.error('AI Detection API error:', error);
    return res.status(500).json({
      error: 'AI content detection failed',
      details: error.message,
    });
  }
}
