import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ChatMessage } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const streamChatResponse = async (
  history: ChatMessage[],
  currentCode: string,
  userMessage: string
): Promise<AsyncIterable<string>> => {
  const ai = getClient();
  
  // Create a chat session with system instruction acting as the Agent
  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: `You are CodeIntel, an advanced Agentic AI integrated into a VS Code-like environment. 
      Your capabilities include semantic search, code explanation, and refactoring suggestions.
      
      The user is currently viewing the following code file. Answer their questions based on this context.
      If asked about efficiency, explain how your architecture (Client-Server, React, Node) improves performance.
      
      CURRENT CODE CONTEXT:
      ${currentCode}
      
      Be concise, technical, and helpful. Use Markdown for code snippets.`,
      temperature: 0.7,
    },
    history: history.filter(h => h.role !== 'system').map(h => ({
      role: h.role,
      parts: [{ text: h.content }]
    }))
  });

  const result = await chat.sendMessageStream({
    message: userMessage
  });

  // Generator to yield chunks of text
  async function* generator() {
    for await (const chunk of result) {
      const c = chunk as GenerateContentResponse;
      if (c.text) {
        yield c.text;
      }
    }
  }

  return generator();
};

export const generateEfficiencyMetrics = async (code: string): Promise<string> => {
  const ai = getClient();
  const prompt = `Analyze the following code and generate a JSON response with efficiency metrics.
  
  Code:
  ${code.substring(0, 2000)}... (truncated)

  Return ONLY valid JSON with this schema:
  {
    "complexityScore": number (1-100),
    "maintainabilityIndex": number (1-100),
    "estimatedEfficiencyGain": number (percentage 0-100 assuming AI optimization),
    "topIssues": string[] (max 3 short strings)
  }
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json'
    }
  });

  return response.text || "{}";
};
