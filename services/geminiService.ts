import { GoogleGenAI, Type, Modality } from "@google/genai";

// Initialize the Gemini API client
// The API key is guaranteed to be available in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates meme captions based on the provided image.
 * Uses 'gemini-3-pro-preview' for advanced image understanding and humor generation.
 */
export const generateMagicCaptions = async (base64Image: string, language: string = 'English', tone: string = 'funny'): Promise<string[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-pro-preview",
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: "image/png", // Assuming PNG/JPEG, the API handles standard formats
                            data: base64Image
                        }
                    },
                    {
                        text: `Analyze this image and generate 5 ${tone}, witty, and relevant meme captions in ${language}. The captions should be short and punchy.`
                    }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.STRING
                    }
                }
            }
        });

        const jsonStr = response.text?.trim();
        if (!jsonStr) return [];
        
        const captions = JSON.parse(jsonStr) as string[];
        return captions;
    } catch (error) {
        console.error("Error generating captions:", error);
        throw error;
    }
};

/**
 * Edits the provided image based on a text prompt using generative AI.
 * Uses 'gemini-2.5-flash-image' (Nano Banana) for image editing.
 */
export const editMemeImage = async (base64Image: string, prompt: string): Promise<string | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64Image,
                            mimeType: 'image/png', // Or jpeg, we can normalize this before calling
                        },
                    },
                    {
                        text: prompt,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        // Extract the generated image
        const parts = response.candidates?.[0]?.content?.parts;
        if (parts) {
             for (const part of parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    // Convert raw base64 to a data URL
                    // Note: The API usually returns raw bytes, we need to assume a mime type or extract it if possible. 
                    // Usually gemini-2.5-flash-image returns PNG or JPEG. We'll assume PNG for the data URL header.
                    return `data:image/png;base64,${base64ImageBytes}`;
                }
             }
        }
        
        return null;
    } catch (error) {
        console.error("Error editing image:", error);
        throw error;
    }
};

/**
 * Generates audio speech for the given text using Gemini TTS.
 * Uses 'gemini-2.5-flash-preview-tts'
 */
export const generateMemeAudio = async (text: string, voiceName: string): Promise<string | null> => {
    try {
        if (!text || text.trim().length === 0) return null;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: {
                parts: [
                    {
                        text: text,
                    }
                ]
            },
            config: {
                // Use string literal 'AUDIO' to avoid potential Enum resolution issues in some environments
                responseModalities: ['AUDIO' as any], 
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: voiceName },
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        return base64Audio || null;
    } catch (error) {
        console.error("Error generating audio:", error);
        throw error;
    }
};
