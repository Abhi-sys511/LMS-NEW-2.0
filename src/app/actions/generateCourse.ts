"use server";

import { GoogleGenAI } from "@google/genai";

// Removed maxDuration because it causes build errors in Server Actions

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateCourse(roadmap: string) {
  if (!roadmap) {
    throw new Error("Missing roadmap context");
  }

  const prompt = `You are an expert course creator.

Based on the EXACT learning roadmap provided below, generate structured lesson content for the course. 

ROADMAP:
"""
${roadmap}
"""

Instructions:
1. Go through EVERY Week and EVERY Day listed in the roadmap. 
2. For each Day's Module/Lesson, write EXACTLY 2 SHORT SENTENCES of instructional text. DO NOT WRITE LONG PARAGRAPHS. DO NOT INCLUDE CODE SNIPPETS.
3. IMPORTANT: Ensure the final JSON is complete and not truncated. If the roadmap is long, prioritize brevity over detail to ensure completion.
4. Format the output EXACTLY as a JSON array of Module objects. DO NOT wrap it in markdown block quotes or backticks. Just raw JSON.

Return a JSON array where each object represents a Module (e.g. one Day from the roadmap), containing:
- "title": String (The name of the module/topic)
- "type": String (e.g. "Theory + Quiz", "Interactive Lesson", "Case Study")
- "duration": String (e.g. "15 min", "30 min")
- "content": String (The 2 short sentences of instructional text)

Example JSON schema:
[
  {
    "title": "Module 1 Basics",
    "type": "Theory",
    "duration": "10 min",
    "content": "This module introduces the core concepts. You will learn the basics today."
  }
]
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        // Force JSON output
        responseMimeType: "application/json",
        // Increase the token limit to allow for the full course generation
        maxOutputTokens: 8192,
      }
    });

    // Parse and return the structured JSON data
    let jsonText = response.text;
    if (!jsonText) throw new Error("No text returned from Gemini");

    // Clean potential generic markdown wrappings
    const cleanedJsonText = jsonText.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();

    try {
      return JSON.parse(cleanedJsonText);
    } catch (parseError: any) {
      console.error("JSON Parsing Error at position:", parseError.message);
      console.log("JSON Length:", cleanedJsonText.length);
      console.log("JSON Start:", cleanedJsonText.substring(0, 100));
      console.log("JSON End:", cleanedJsonText.substring(cleanedJsonText.length - 100));

      // Attempt a very basic "closure" for truncated arrays
      if (cleanedJsonText.startsWith('[') && !cleanedJsonText.endsWith(']')) {
        try {
          // Find the last complete object and close the array
          const lastBrace = cleanedJsonText.lastIndexOf('}');
          if (lastBrace !== -1) {
            const recoveredJson = cleanedJsonText.substring(0, lastBrace + 1) + ']';
            console.log("Attempting to recover truncated JSON...");
            return JSON.parse(recoveredJson);
          }
        } catch (recoveryError) {
          console.error("Recovery failed:", recoveryError);
        }
      }

      throw new Error(`Invalid JSON format: ${parseError.message}`);
    }
  } catch (error: any) {
    console.error("Error generating course:", error);
    throw new Error("Failed to generate course: " + error.message);
  }
}

