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
    const { text, compareAgainst = [] } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text to analyze is required' });
    }

    if (!genAI) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Analyze this student academic text for originality, potential internet/academic sources similarity, and detect formulaic phrases or copied phrasing.

STUDENT TEXT:
"""
${text.slice(0, 10000)}
"""

Respond with a strictly valid JSON object with this structure:
{
  "originalityScore": number (0 to 100),
  "similarityScore": number (0 to 100),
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
      throw new Error('Failed to parse JSON from AI output');
    }

    const parsedResult = JSON.parse(jsonMatch[0]);

    return res.status(200).json({
      success: true,
      analysis: parsedResult,
    });
  } catch (error) {
    console.error('Plagiarism API error:', error);
    return res.status(500).json({
      error: 'Plagiarism analysis failed',
      details: error.message,
    });
  }
}
