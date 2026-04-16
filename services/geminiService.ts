
import { GoogleGenAI } from "@google/genai";

export const getDesignAdvice = async (prompt: string, context: string = "") => {
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return "AI Consultant is unavailable: no GEMINI_API_KEY configured in .env.local.";
  }
  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Context about the mall brands: ${context}\n\nUser Question: ${prompt}`,
      config: {
        systemInstruction: "You are an expert AI Interior Design Consultant for a high-end furniture mall called 'The Design Hub'. Your goal is to help professional interior designers select pieces from the mall's various brands, understand loyalty incentives, and offer styling advice. Be professional, elegant, and helpful.",
        temperature: 0.7,
      },
    });
    // The GenerateContentResponse object features a .text property (not a method)
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm sorry, I'm having trouble connecting to my design databases right now. Please try again in a moment.";
  }
};
