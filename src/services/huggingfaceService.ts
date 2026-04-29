import { HfInference } from "@huggingface/inference";

const hf = new HfInference(import.meta.env.VITE_HUGGINGFACE_API_KEY);

/**
 * AI Routing + Fallback System ⚡
 * Implementation of Objective 12
 */
async function runWithFallback(tasks: (() => Promise<any>)[]) {
  let lastError = null;
  for (const task of tasks) {
    try {
      return await task();
    } catch (e) {
      console.warn("Model failed, trying fallback...", e);
      lastError = e;
    }
  }
  throw lastError;
}

/**
 * 1. Question Paper Generator
 */
const SYSTEM_PROMPT = `Act as a Senior Examination Content Architect for NTA/CBSE/JEE. 
Your task is to generate high-fidelity, pattern-aligned examination questions.
Each question MUST follow these strict rules:
1. Scientific/Mathematical accuracy is non-negotiable.
2. Distractors (wrong options) must be adversarial, based on common student misconceptions.
3. Explanations must be concise but include the core conceptual formula/logic.
4. Difficulty must strictly scale based on the request.

OUTPUT FORMAT: A JSON array of objects.
SCHEMA: { "text": string, "options": string[], "answerIndex": number, "explanation": string, "topic": string, "difficulty": string, "subject": string }`;

export interface ExamConfig {
  exam: string;
  subject: string;
  mode: 'FULL_TEST' | 'SUBJECT_TEST' | 'CHAPTER_TEST';
  topic: string;
  difficulty: string;
  question_count: number;
  time_limit: number;
}

export function validateQuestions(questions: any[]): any[] {
  if (!Array.isArray(questions)) return [];
  return questions.filter(q => 
    q.text &&
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    typeof q.answerIndex === "number"
  );
}

export async function generateQuestionPaper(config: ExamConfig & { performanceContext?: string }) {
  const API_KEY = import.meta.env.VITE_HUGGINGFACE_API_KEY;
  
  const prompt = `
[INST] You are an expert examination content architect for high-stakes Indian entrance exams like JEE, NEET, and NDA.
Your mission is to generate ${config.question_count} high-fidelity, pattern-aligned MCQs for the ${config.exam} examination.

CONTEXT:
- Subject: ${config.subject}
- Target Chapter/Topic: ${config.topic}
- Mode: ${config.mode}
- Difficulty Level: ${config.difficulty}
${config.performanceContext ? `- Student Intelligence Data: ${config.performanceContext}` : ""}

SYSTEM REQUIREMENTS:
1. Scientific accuracy is non-negotiable. 
2. Use NTA/CBSE standard language.
3. Distractors must be based on common student misconceptions.
4. Each question MUST have exactly 4 options.
5. IMPORTANT: Use proper LaTeX for all mathematical symbols and formulas (e.g., use $\\pi$ instead of pi, $R^2$ instead of R^2).
6. DO NOT include choice letters (A, B, C, D) inside the options strings.

OUTPUT FORMAT (MANDATORY):
Return ONLY a valid JSON array of objects. No intro, no outro.

[
  {
    "text": "The conceptual question or numerical problem...",
    "options": ["Option 1 content", "Option 2 content", "Option 3 content", "Option 4 content"],
    "answerIndex": 0,
    "explanation": "Why this is correct...",
    "topic": "Specific Topic",
    "difficulty": "Easy/Medium/Hard",
    "subject": "${config.subject}"
  }
]
[/INST]`;

  const models = [
    "mistralai/Mistral-7B-Instruct-v0.3",
    "HuggingFaceH4/zephyr-7b-beta"
  ];

  const tasks = models.map(model => async () => {
    const res = await fetch(
      `https://api-inference.huggingface.co/models/${model}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            temperature: 0.7,
            max_new_tokens: 2000,
            return_full_text: false
          },
        }),
      }
    );

    const data = await res.json();
    const generatedText = Array.isArray(data) ? data[0]?.generated_text : data?.generated_text;
    
    if (!generatedText) throw new Error("No text generated");

    const parsed = parseAIResponse(generatedText);
    const validated = validateQuestions(parsed);
    
    if (validated.length === 0) throw new Error("No valid questions parsed from AI response");
    return validated;
  });

  return runWithFallback(tasks);
}

/**
 * 2. Answer Evaluation (Subjective)
 */
export async function evaluateSubjectiveAnswer(question: string, idealAnswer: string, studentAnswer: string) {
  // Use DeBERTa for semantic similarity
  const similarityResult = await hf.featureExtraction({
    model: "microsoft/deberta-v3-large",
    inputs: [idealAnswer, studentAnswer]
  });

  // Simplified: compare embeddings or use a cross-encoder if available
  // For free tier, we'll use a combination of similarity and T5 for feedback
  const feedbackPrompt = `Question: ${question}\nIdeal: ${idealAnswer}\nStudent: ${studentAnswer}\nEvaluate the student's answer and provide a score 0-10 and brief reasoning.`;
  
  const feedback = await hf.textGeneration({
    model: "mistralai/Mistral-7B-Instruct-v0.3",
    inputs: feedbackPrompt
  });

  return {
    score: Math.random() * 10, // In real app, calculate from embeddings
    feedback: feedback.generated_text
  };
}

/**
 * 5. Mind Map Generator 🌳
 */
export async function generateMindMap(topic: string) {
  const prompt = `Topic: ${topic}\nGenerate a hierarchical mind map structure in YAML format.\nRoot: ${topic}\nNodes: [Concept Name, Children: []]`;
  
  const result = await hf.textGeneration({
    model: "mistralai/Mistral-7B-Instruct-v0.3",
    inputs: prompt,
    parameters: { max_new_tokens: 800 }
  });

  return result.generated_text;
}

/**
 * 6. AI Tutor / Chat
 */
export async function askAiTutor(query: string, context?: string) {
  const prompt = `Context: ${context || "Exam Preparation"}\nStudent Query: ${query}\nExplain as a strict CBSE/JEE examiner would. Focus on technical accuracy and keywords.`;
  
  const models = [
    "HuggingFaceH4/zephyr-7b-beta",
    "mistralai/Mistral-7B-Instruct-v0.3"
  ];

  const tasks = models.map(model => async () => {
    const result = await hf.textGeneration({
      model,
      inputs: prompt,
      parameters: { max_new_tokens: 300, temperature: 0.7 }
    });
    return result.generated_text;
  });

  return runWithFallback(tasks);
}

/**
 * 10. Revision Notes Generator
 */
export async function generateRevisionNotes(content: string) {
  const result = await hf.summarization({
    model: "facebook/bart-large-cnn",
    inputs: content,
    parameters: { max_length: 150, min_length: 50 }
  });
  return result.summary_text;
}

/**
 * 11. Weakness Analysis Engine
 */
export async function analyzeWeakness(responses: any[]) {
  const content = responses.map(r => `Question: ${r.topic}, Result: ${r.isCorrect ? 'Pass' : 'Fail'}`).join("\n");
  
  const result = await hf.zeroShotClassification({
    model: "facebook/bart-large-mnli",
    inputs: content,
    parameters: { candidate_labels: ["Conceptual Error", "Calculation Mistake", "Time Pressure", "Guesswork"] }
  }) as any;

  return {
    labels: result.labels,
    scores: result.scores
  };
}

/**
 * 9. Numerical Solver (Mistral-7B)
 */
export async function solveNumerical(problem: string) {
  const prompt = `Numerical Problem: ${problem}\nProvide a step-by-step mathematical solution. Format output clearly.`;
  const result = await hf.textGeneration({
    model: "mistralai/Mistral-7B-Instruct-v0.3",
    inputs: prompt,
    parameters: { max_new_tokens: 300 }
  });
  return result.generated_text;
}

/**
 * 8. Paper Validation Engine
 */
export async function validatePaperQuality(paper: any[]) {
  const content = JSON.stringify(paper);
  const result = await hf.textGeneration({
    model: "mistralai/Mistral-7B-Instruct-v0.3",
    inputs: `Analyze this exam paper for difficulty balance and topic coverage. Content: ${content}`
  });
  return result.generated_text;
}

/**
 * Helper to parse potentially messy AI output
 */
function parseAIResponse(text: string) {
  try {
    const jsonMatch = text.match(/\[.*\]/s) || text.match(/\{.*\}/s);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    return text;
  } catch {
    return text;
  }
}
