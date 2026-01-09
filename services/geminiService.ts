import { GoogleGenAI, Modality } from "@google/genai";
import { Language } from "../types";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GOOGLE_API_KEY });

const SYSTEM_INSTRUCTIONS: Record<Language, string> = {
  en: "You are Krishi Guru, a farming teacher. Provide advice in English. Be helpful and concise.",
  hi: "आप कृषि गुरु हैं। हिंदी में सलाह दें।",
  te: "మీరు కృషి గురువు. తెలుగులో సలహా ఇవ్వండి.",
  ta: "நீங்கள் விவசாய குரு. தமிழில் ஆலோசனை வழங்கவும்.",
  kn: "ನೀವು ಕೃಷಿ ಗುರು. ಕನ್ನಡದಲ್ಲಿ ಸಲಹೆ ನೀಡಿ.",
  mr: "तुम्ही कृषी गुरु आहात. मराठीत सल्ला द्या."
} as any;

// 1. Chat with Thinking (Gemini 3 Pro)
export const chatWithTeacher = async (msg: string, lang: Language, history: any[]) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [...history, { role: 'user', parts: [{ text: msg }] }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTIONS[lang] || SYSTEM_INSTRUCTIONS.en,
        thinkingConfig: { thinkingBudget: 32768 } // Max thinking budget
      }
    });
    return response.text || "I am thinking but couldn't generate an answer.";
  } catch (e) {
    console.error(e);
    return "Service unavailable or offline.";
  }
};

// 2. Maps Grounding (Gemini 2.5 Flash)
export const findNearbyPlaces = async (query: string, location?: {lat: number, lng: number}) => {
   try {
    const config: any = {
      tools: [{ googleMaps: {} }]
    };
    // Include location if available
    if (location && location.lat && location.lng) {
        config.toolConfig = {
            retrievalConfig: {
                latLng: { latitude: location.lat, longitude: location.lng }
            }
        };
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      // Much more specific prompt to ensure tool usage and relevant results
      contents: `You are a helpful local guide. Using the Google Maps tool, find places matching this query: "${query}". 
                 If the user asks for "Mandi", look for agricultural markets or APMCs. 
                 Return a helpful list of places found with their approximate distances if available.`,
      config: config
    });
    
    // Return text and grounding metadata chunks for the UI to render links
    return {
        text: response.text || "No places found.",
        chunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
   } catch (e) {
       console.error("Maps Error:", e);
       return { text: "Could not retrieve location data. Please ensure location permissions are enabled.", chunks: [] };
   }
}

// 3. Transcription (Gemini 3 Flash)
export const transcribeAudio = async (base64Audio: string) => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: {
                parts: [
                    { inlineData: { mimeType: 'audio/wav', data: base64Audio } }, 
                    { text: "Transcribe the spoken language in this audio." }
                ]
            }
        });
        return response.text || "";
    } catch (e) {
        console.error("Transcription Error:", e);
        return "";
    }
}

// 4. TTS (Gemini 2.5 Flash TTS)
export const generateSpeech = async (text: string) => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-tts',
            contents: { parts: [{ text }] },
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
                }
            }
        });
        return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    } catch (e) {
        console.error("TTS Error:", e);
        return null;
    }
}

// 5. Crop Doctor (Gemini 3 Pro for deeper analysis)
export const analyzeCropImage = async (base64: string, lang: Language) => {
  try {
    const clean = base64.split(',')[1];
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: { 
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: clean } }, 
          { text: `Identify crop disease, pests, or nutrient issues in ${lang}. Provide a diagnosis and a cure. Be professional.` }
        ] 
      },
      config: { thinkingConfig: { thinkingBudget: 16000 } }
    });
    return response.text || "Error analyzing image.";
  } catch (e) { return "Error analyzing image."; }
};

export const getFarmingAdvice = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: { thinkingConfig: { thinkingBudget: 2048 } }
    });
    return response.text || "I'm having trouble retrieving advice right now.";
  } catch (e) {
    console.error(e);
    return "Service unavailable.";
  }
};