import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateAdaptiveQuestion(topic: string, difficulty: string, examType: string) {
  const prompt = `Generate a highly realistic multiple-choice question for ${examType} exam.
  Topic: ${topic}
  Difficulty: ${difficulty}
  Constraint: Include adversarial wrong options based on common student misconceptions.
  
  Format: JSON { text, options: string[], correctOption: number, explanation: string, concept: string }`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctOption: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
          concept: { type: Type.STRING }
        },
        required: ["text", "options", "correctOption", "explanation", "concept"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function analyzeBehavior(responses: any[]) {
  const prompt = `Perform cognitive diagnostics on these student responses: ${JSON.stringify(responses)}.
  Identify:
  1. Weak topics (Topic Weakness Decay)
  2. Guessing patterns
  3. Predicted AIR (All India Rank)
  
  Return JSON with weaknessData, staminaScore, and rankSuggestion.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text);
}
