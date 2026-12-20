
import { GoogleGenAI, GenerateContentParameters, GenerateContentResponse } from "@google/genai";
import { withRetry } from "../utils/apiUtils";

/**
 * A robust client for interacting with the Gemini API.
 * Handles API key management, model selection, and retry logic.
 */
class GeminiClient {
  private getApiKey(): string {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY' || apiKey === 'YOUR_API_KEY') {
      throw new Error("GEMINI_API_KEY is not valid or not defined. Please ensure your API key is correctly configured in the Secrets tab.");
    }
    return apiKey;
  }

  /**
   * Generates content using the Gemini API with built-in retry logic.
   * @param params Parameters for the content generation.
   * @returns The generated content response.
   */
  async generateContent(params: GenerateContentParameters): Promise<GenerateContentResponse> {
    const ai = new GoogleGenAI({ apiKey: this.getApiKey() });
    
    return withRetry(async () => {
      return await ai.models.generateContent(params);
    });
  }

  /**
   * Helper to determine the best model for a task (optimizing for free tier).
   * @param taskType The type of task being performed.
   * @returns The model name.
   */
  getDefaultModel(taskType: 'text' | 'image' | 'vision' = 'text'): string {
    switch (taskType) {
      case 'image':
        return 'gemini-2.5-flash-image';
      case 'vision':
        return 'gemini-2.5-flash';
      case 'text':
      default:
        return 'gemini-2.5-flash';
    }
  }
}

export const geminiClient = new GeminiClient();
