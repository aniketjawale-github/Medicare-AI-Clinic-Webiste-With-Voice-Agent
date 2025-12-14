import { GoogleGenAI } from "@google/genai";
import { Booking, Doctor } from "../types";

export async function generateDailyReport(bookings: Booking[], doctors: Doctor[]): Promise<string> {
  if (!process.env.API_KEY) throw new Error("API Key missing");
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const confirmedBookings = bookings.filter(b => b.status === 'Confirmed');
  const today = new Date().toISOString().split('T')[0];
  const todaysBookings = confirmedBookings.filter(b => b.date === today);
  
  const dataContext = JSON.stringify({
    totalBookings: bookings.length,
    activeBookings: confirmedBookings.length,
    todayDate: today,
    todaysCount: todaysBookings.length,
    doctors: doctors.map(d => d.name),
    recentBookings: bookings.slice(-10) // Send last 10 for context
  });

  const prompt = `
    You are an AI Hospital Administrator. Analyze the following booking data JSON and generate a concise executive summary.
    
    Data: ${dataContext}
    
    Format the response in HTML (using simple tags like <p>, <ul>, <li>, <strong>).
    Do not use Markdown.
    
    Include:
    1. A greeting with the current date.
    2. Key metrics (Total volume, today's volume).
    3. An insight about doctor utilization or booking trends.
    4. A recommendation for the clinic manager.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Could not generate report.";
  } catch (e) {
    console.error(e);
    return "Error generating AI report. Please check API quota.";
  }
}