
import { GoogleGenAI } from "@google/genai";

export const transcribeVideo = async (videoBase64: string, mimeType: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { data: videoBase64, mimeType: mimeType } },
          { text: "Lütfen bu videodaki konuşmaları döküm haline getir. Konuşmacıları belirt." },
        ],
      },
      config: { temperature: 0.1 },
    });
    return response.text || "Döküm oluşturulamadı.";
  } catch (error) {
    throw new Error("API hatası oluştu.");
  }
};
