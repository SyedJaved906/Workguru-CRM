
import { GoogleGenAI } from "@google/genai";
import type { Client, Job } from '../types';

export const generateJobSummary = async (job: Job, client: Client | undefined): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API key not configured. Please set the API_KEY environment variable.";
  }
  if (!client) {
    return "Client information is missing for this job.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      You are a helpful operations assistant for a service business. Summarize the following job in 2-3 concise sentences for a manager's daily review. 
      Focus on the client, location, job type, and scheduled date/time.

      Job Information:
      - Title: ${job.title}
      - Value: $${job.value.toLocaleString()}
      - Current Status: ${job.status}
      - Scheduled Date: ${new Date(job.jobDate).toLocaleString()}
      - Client Name: ${client.name}
      - Address: ${client.address}

      Provide a brief, professional summary.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating job summary:", error);
    return "Failed to generate AI summary. Please check the console for details.";
  }
};