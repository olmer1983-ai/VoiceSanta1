import { GoogleGenAI, Modality, Type } from "@google/genai";
import { VoiceName, VoiceSpeed, VoiceEmotion } from "../types";
import { decodeBase64, decodeAudioData, audioBufferToWav } from "../utils/audioUtils";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Constants
const TTS_MODEL = 'gemini-2.5-flash-preview-tts';
const TEXT_MODEL = 'gemini-2.5-flash';

/**
 * Generates a festive message text based on a child's name and optional context.
 */
export async function generateSantaText(name: string, wish?: string): Promise<string> {
  try {
    const prompt = `
      Write a short, warm, and magical greeting from Santa Claus (Ded Moroz) in Russian for a child named "${name}".
      ${wish ? `Include a mention of this context: "${wish}".` : ''}
      The tone should be kind, grandfatherly, and encouraging.
      Keep it under 60 words.
      Use colorful, expressive language suitable for a high-quality cartoon.
      Do not include "Ded Moroz:" or any script prefixes, just the spoken text.
    `;

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
    });

    return response.text || "С Новым Годом!";
  } catch (error) {
    console.error("Text generation failed:", error);
    throw new Error("Failed to write the magic letter.");
  }
}

/**
 * Generates speech audio from text using Gemini TTS with style controls.
 */
export async function generateSantaSpeech(
  text: string, 
  voice: VoiceName,
  emotion: VoiceEmotion = 'cheerful',
  speed: VoiceSpeed = 'normal'
): Promise<{ blob: Blob; url: string }> {
  try {
    // Construct style instructions with theatrical direction
    let emotionDesc = "joyful and warm";
    switch (emotion) {
      case 'mysterious': 
        emotionDesc = "full of wonder, magic, and soft mystery"; 
        break;
      case 'formal': 
        emotionDesc = "grand, epic, and ceremonious, with deep resonance"; 
        break;
      case 'whisper': 
        emotionDesc = "soft, conspiratorial, and gentle, like sharing a magical secret"; 
        break;
      case 'cheerful': 
      default: 
        emotionDesc = "booming, incredibly jolly, laughing, and enthusiastic"; 
        break;
    }

    let speedDesc = "a natural storytelling pace";
    switch (speed) {
      case 'slow': speedDesc = "a slow, deliberate, grandfatherly pace"; break;
      case 'fast': speedDesc = "a fast, energetic, and excited pace"; break;
    }

    // Roleplay prompt for realistic cartoon voice
    const textToSay = `
      Act as Ded Moroz (Russian Santa Claus) speaking to a young child.
      Your voice should be deep, kind, textured, and very expressive, exactly like in a high-quality animated movie.
      Performance direction: Speak ${emotionDesc} and at ${speedDesc}.
      
      Say the following text in Russian:
      "${text}"
    `;

    const response = await ai.models.generateContent({
      model: TTS_MODEL,
      contents: [{ parts: [{ text: textToSay }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error("No audio data received from the North Pole.");
    }

    // Decode PCM
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const rawBytes = decodeBase64(base64Audio);
    const audioBuffer = await decodeAudioData(rawBytes, audioContext, 24000, 1);

    // Convert to WAV Blob for easier handling (play/download)
    const wavBlob = audioBufferToWav(audioBuffer);
    const url = URL.createObjectURL(wavBlob);

    return { blob: wavBlob, url };

  } catch (error) {
    console.error("Speech generation failed:", error);
    throw new Error("Santa's radio is experiencing interference. Please try again.");
  }
}