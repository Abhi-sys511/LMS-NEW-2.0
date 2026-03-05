"use server";

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateLessonQuiz(lessonTitle: string, lessonContent: string) {
    if (!lessonTitle || !lessonContent) {
        throw new Error("Missing lesson context for quiz generation");
    }

    const prompt = `You are an expert educator. Based on the lesson content provided below, generate a 5-question multiple-choice quiz.

LESSON TITLE: ${lessonTitle}
LESSON CONTENT: ${lessonContent}

Instructions:
1. Generate EXACTLY 5 multiple-choice questions.
2. Each question must have 4 options.
3. One option must be correct.
4. Format the output as a JSON array of objects.

JSON schema:
[
  {
    "question": "Question text?",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "correctAnswer": "The exact text of the correct option"
  }
]

DO NOT include any markdown or extra text. Just the raw JSON array.`;

    try {
        const response = await ai.models.generateContent({
            // Using a stable flash model
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
            }
        });

        const jsonText = response.text;
        if (!jsonText) throw new Error("No quiz text returned from Gemini");

        const cleanedJsonText = jsonText.replace(/^```json\s*/i, '').replace(/\s*```$/i, '');
        return JSON.parse(cleanedJsonText);
    } catch (error: any) {
        console.error("Error generating quiz:", error);
        throw new Error("Failed to generate quiz: " + error.message);
    }
}
