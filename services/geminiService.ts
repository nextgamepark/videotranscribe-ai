
import { GoogleGenAI } from "@google/genai";

// Fixed: Using process.env.API_KEY directly as required by the guidelines.
// This resolves the "Property 'env' does not exist on type 'ImportMeta'" error.
export const transcribeVideo = async (videoBase64: string, mimeType: string): Promise<string> => {
  // Always initialize GoogleGenAI with a named parameter using process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              data: videoBase64,
              mimeType: mimeType,
            },
          },
          {
            text: `Lütfen bu videodaki tüm konuşmaları tam ve eksikosuz olarak metne dök. 
              Eğer birden fazla konuşmacı varsa onları 'Konuşmacı 1', 'Konuşmacı 2' şeklinde belirt. 
              Zaman damgaları ekleyebiliyorsan ekle. 
              Yanıtı sadece döküm metni olarak ver, açıklama yapma.`,
          },
        ],
      },
      config: {
        temperature: 0.1,
        topP: 0.95,
      },
    });

    // Access the .text property directly as it is not a method.
    return response.text || "Döküm oluşturulamadı.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // Generic error handling for user feedback.
    throw new Error("Video işlenirken bir hata oluştu. Dosya çok büyük veya günlük kota dolmuş olabilir.");
  }
};
