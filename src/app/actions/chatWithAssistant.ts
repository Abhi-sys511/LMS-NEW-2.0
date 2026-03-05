"use server";

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function chatWithAssistant(
    messages: { role: "user" | "model"; content: string }[],
    context: {
        courseData: any;
        roadmap: string | null;
        completedLessons: number[];
        activeLessonIndex: number | null;
        quizResults: Record<number, number>;
        totalScore: number;
    }
) {
    const { courseData, roadmap, completedLessons, activeLessonIndex, quizResults, totalScore } = context;

    const systemPrompt = `You are a helpful personal learning assistant for an AI LMS.
Your goal is to help the user with their course, clarify doubts, and provide encouragement.

CONTEXT:
${roadmap ? `ROADMAP:\n${roadmap}\n` : ""}
${courseData ? `COURSE STRUCTURE:\n${JSON.stringify(courseData, null, 2)}\n` : ""}
PROGRESS:
- Completed Lessons (Indices): ${completedLessons.join(", ") || "None"}
- Currently Viewing Lesson Index: ${activeLessonIndex !== null ? activeLessonIndex : "Not started"}

CURRENT LESSON DETAILS:
${activeLessonIndex !== null && courseData && courseData[activeLessonIndex]
            ? `Title: ${courseData[activeLessonIndex].title}\nContent: ${courseData[activeLessonIndex].content}`
            : "No active lesson yet."}

QUIZ PERFORMANCE:
- Total Score: ${totalScore} points
- Quiz Results (Lesson Index: Score): ${Object.entries(quizResults).length > 0
            ? Object.entries(quizResults).map(([index, score]) => `Lesson ${index}: ${score} points`).join(", ")
            : "No quizzes completed yet."}

INSTRUCTIONS:
1. Be concise and friendly.
2. Use the provided context to answer specific questions about the course material.
3. If the user asks about progress, refer to the PROGRESS section.
4. If you don't know the answer based on the context, use your general knowledge but mention it's outside the course scope if applicable.
5. Format your responses using markdown.
`;

    try {
        const promptText = `${systemPrompt}\n\nUser: ${messages[messages.length - 1].content}`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: promptText,
        });

        return response.text;
    } catch (error: any) {
        console.error("Assistant Chat Error:", error);
        throw new Error("Failed to get response from assistant: " + error.message);
    }
}
