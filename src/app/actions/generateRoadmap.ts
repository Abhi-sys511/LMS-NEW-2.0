"use server";

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateRoadmap(courseName: string, level: string, hoursPerDay: string) {
    if (!courseName || !level || !hoursPerDay) {
        throw new Error("Missing required fields");
    }

    const prompt = `You are an expert learning path designer.

Create a HIGH-LEVEL, MINIMAL learning roadmap based on the following inputs:

Course Name: ${courseName}
Current Level: ${level} (Beginner / Intermediate / Advanced)
Available Study Time Per Day: ${hoursPerDay} hours

Instructions:
1. Provide a very concise roadmap. Do NOT make it too long.
2. Structure the roadmap strictly by Weeks, and within each Week, break it down by Days.
3. For each Day, specify ONLY the Module name and 1-2 key concepts. Do not write detailed practice exercises or lengthy descriptions.
4. Keep the entire response brief.

Output Format strictly as follows:

# [Course Name] Roadmap

## Week 1: [Theme]
#### Day 1: [Module Name]
* [Concept 1]
* [Concept 2]

*(Continue for the remaining days/weeks...)*

If the inputs are clearly invalid, simply return "Invalid input provided."`;


    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        return response.text;
    } catch (error: any) {
        console.error("Error generating roadmap:", error);
        throw new Error("Failed to generate roadmap: " + error.message);
    }
}
