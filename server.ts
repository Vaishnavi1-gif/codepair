import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini client on the server
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Helper function to call Gemini
async function callGemini(systemInstruction: string, prompt: string, responseMimeType?: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: responseMimeType || "text/plain",
      },
    });
    return response.text;
  } catch (err: any) {
    console.error("Gemini API error:", err);
    throw new Error(err.message || "Failed to generate content from AI");
  }
}

// 1. Generate Summary Endpoint
app.post("/api/generate/summary", async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Document text is required" });
  }

  const systemInstruction = `You are an expert AI Study Assistant. Your task is to analyze the provided study material and generate:
1. A concise, structured executive summary.
2. A list of key concepts, each with a brief description.
3. Important potential exam questions divided by marks: 2-mark, 5-mark, and 10-mark questions.

You MUST respond strictly with a valid JSON object matching this schema:
{
  "summaryText": "string (detailed markdown of the summary)",
  "keyConcepts": [
    { "concept": "string", "description": "string" }
  ],
  "importantQuestions": [
    { "question": "string", "marks": 2 },
    { "question": "string", "marks": 5 },
    { "question": "string", "marks": 10 }
  ]
}`;

  try {
    const resultText = await callGemini(
      systemInstruction,
      `Analyze this text and output JSON:\n\n${text.substring(0, 50000)}`,
      "application/json"
    );
    if (!resultText) throw new Error("Empty response from AI");
    const parsed = JSON.parse(resultText);
    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Generate Smart Notes Endpoint
app.post("/api/generate/notes", async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Document text is required" });
  }

  const systemInstruction = `You are an expert academic tutor. Generate highly structured study notes from the provided material.
The notes must include:
- Headings & Subheadings
- Core definitions in boxes or blockquotes
- Detailed bullet points explaining key topics
- Relevant examples
- Important formulas (using standard math notations or LaTeX)
- Text-based diagrams / ASCII flowcharts if helpful to explain processes.

Format the output as a beautiful, comprehensive Markdown document.
Respond strictly in JSON with the format:
{
  "notesText": "string (the Markdown formatted notes)"
}`;

  try {
    const resultText = await callGemini(
      systemInstruction,
      `Create structured study notes for this content:\n\n${text.substring(0, 50000)}`,
      "application/json"
    );
    if (!resultText) throw new Error("Empty response from AI");
    const parsed = JSON.parse(resultText);
    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Generate Flashcards Endpoint
app.post("/api/generate/flashcards", async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Document text is required" });
  }

  const systemInstruction = `You are an AI learning booster. Create a deck of 8-12 highly effective Q&A flashcards from the text provided.
Each card should test core concepts, definitions, or equations.
Ensure the questions are challenging but direct, and answers are comprehensive yet concise.

Respond strictly in JSON with the format:
{
  "cards": [
    { "question": "string", "answer": "string" }
  ]
}`;

  try {
    const resultText = await callGemini(
      systemInstruction,
      `Generate flashcards from this text:\n\n${text.substring(0, 40000)}`,
      "application/json"
    );
    if (!resultText) throw new Error("Empty response from AI");
    const parsed = JSON.parse(resultText);
    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Generate Quiz Endpoint
app.post("/api/generate/quiz", async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Document text is required" });
  }

  const systemInstruction = `You are a professional test developer. Design an interactive study quiz from the provided material.
Generate a mix of:
- 4 MCQs (each with exactly 4 options)
- 2 True/False questions
- 2 Fill-in-the-blank questions
- 2 Short Answer questions

For short answers, provide an exemplary correct answer as reference.
Include an 'explanation' field for each question explaining why the correct answer is right.

Respond strictly in JSON matching this schema:
{
  "questions": [
    {
      "id": "string (e.g. q1, q2)",
      "type": "mcq" | "tf" | "fib" | "sa",
      "question": "string",
      "options": ["string", "string", "string", "string"], // required for mcq only, empty array for others
      "correctAnswer": "string", // correct option value, or "True"/"False", or correct text
      "explanation": "string"
    }
  ]
}`;

  try {
    const resultText = await callGemini(
      systemInstruction,
      `Generate a complete balanced quiz from this text:\n\n${text.substring(0, 40000)}`,
      "application/json"
    );
    if (!resultText) throw new Error("Empty response from AI");
    const parsed = JSON.parse(resultText);
    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. AI Doubt Solver Endpoint
app.post("/api/generate/doubt-solver", async (req, res) => {
  const { text, query, history } = req.body;
  if (!query) {
    return res.status(400).json({ error: "User query is required" });
  }

  const systemInstruction = `You are an empathetic, world-class AI academic tutor. The user is studying a document and has a specific doubt.
Answer their question directly based on the study material provided.
Your answer MUST be structured into exactly four parts:
1. Explanation: A clear, academic explanation.
2. Example: A relatable real-world example.
3. Simple Version: A simplified explanation (like I'm 5).
4. Exam Tip: An insider trick, mnemonic, or tip on how to write this in an exam.

Respond strictly in JSON matching this schema:
{
  "explanation": "string (Markdown)",
  "example": "string (Markdown)",
  "simpleVersion": "string (Markdown)",
  "examTip": "string (Markdown)"
}`;

  const documentContext = text ? `Document Content:\n${text.substring(0, 25000)}\n\n` : "";
  const conversationHistory = history ? `Chat History:\n${JSON.stringify(history)}\n\n` : "";

  try {
    const resultText = await callGemini(
      systemInstruction,
      `${documentContext}${conversationHistory}User's Question: "${query}"`,
      "application/json"
    );
    if (!resultText) throw new Error("Empty response from AI");
    const parsed = JSON.parse(resultText);
    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Exam Answer Generator Endpoint
app.post("/api/generate/exam-answer", async (req, res) => {
  const { text, question, marks } = req.body;
  if (!question || !marks) {
    return res.status(400).json({ error: "Question and marks are required" });
  }

  const systemInstruction = `You are an academic examiner. The user wants you to generate an exemplary, full-marks exam answer for the given question.
The answer must be tailored to the requested marks:
- 2-mark answer: Short, precise, 2 direct points or definitions.
- 5-mark answer: Medium length, introduction, 4-5 bulleted points, definition, example.
- 10-mark answer: Long essay answer, structured introduction, detailed headings with bullet points, formulas/diagram representations, key takeaways, and a conclusion.

Make sure it has flawless structural formatting (using Headings, bullet points, and bold text).
Respond strictly in JSON with format:
{
  "answerText": "string (the complete Markdown formatted answer)"
}`;

  const documentContext = text ? `Context from materials:\n${text.substring(0, 30000)}\n\n` : "";

  try {
    const resultText = await callGemini(
      systemInstruction,
      `${documentContext}Question: "${question}"\nRequested Marks: ${marks}`,
      "application/json"
    );
    if (!resultText) throw new Error("Empty response from AI");
    const parsed = JSON.parse(resultText);
    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Vite / static file serving integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
