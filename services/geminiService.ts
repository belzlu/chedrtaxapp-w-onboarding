import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { createBlob, decodeBase64, decodeAudioData } from './audioUtils';

const AI_KEY = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey: AI_KEY });

// Chat & Vision using Gemini 3 Pro Preview
export const sendMessageToGemini = async (
  history: { role: string; parts: { text: string }[] }[],
  newMessage: string,
  imagePart?: { inlineData: { data: string; mimeType: string } }
) => {
  try {
    const model = 'gemini-3-pro-preview';
    
    // Construct contents. If image exists, it's a multimodal prompt
    // Note: For simple chat without history state management in the backend, we just generate content
    // However, to keep context we usually pass history. 
    // For this implementation, we will use generateContent with the full history as "context" if needed, 
    // or just use the Chat API if we were maintaining a session object.
    
    // Let's use the robust generateContent for single turns or simple chat construction
    const parts: any[] = [];
    if (imagePart) {
      parts.push(imagePart);
    }
    parts.push({ text: newMessage });

    const response = await ai.models.generateContent({
        model: model,
        contents: {
            role: 'user',
            parts: parts
        },
        config: {
            systemInstruction: "You are Chedr TaxPilot, an autonomous tax AI assistant. You help users with tax filing, analyzing documents (W-2s, receipts), and financial advice. Keep answers concise, professional, and helpful. Format output with HTML tags for bolding <b> and line breaks <br> where appropriate. Do not use Markdown.",
        }
    });

    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm having trouble connecting to the tax database right now.";
  }
};

// Image Analysis specifically for OCR/Tax Docs
export const analyzeTaxDocument = async (base64Image: string, mimeType: string) => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64Image,
                            mimeType: mimeType
                        }
                    },
                    {
                        text: "Extract the following fields from this tax document in JSON format: 'type' (e.g., W-2, 1099), 'wages' (number), 'withheld' (number), 'employer' (string). If a field isn't found, use null."
                    }
                ]
            },
            config: {
                responseMimeType: 'application/json'
            }
        });
        
        return JSON.parse(response.text || '{}');
    } catch (e) {
        console.error("Analysis failed", e);
        throw e;
    }
}

// Live API Handling
let liveSession: any = null;
let inputAudioContext: AudioContext | null = null;
let outputAudioContext: AudioContext | null = null;
let nextStartTime = 0;
const sources = new Set<AudioBufferSourceNode>();

export const connectLiveSession = async (
    onMessage: (text: string) => void,
    onAudioPlay: () => void,
    onClose: () => void
) => {
    
    // Cleanup previous if exists
    if (liveSession) disconnectLiveSession();

    inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const outputNode = outputAudioContext.createGain();
    outputNode.connect(outputAudioContext.destination);

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
            onopen: () => {
                console.log("Live Session Opened");
                const source = inputAudioContext!.createMediaStreamSource(stream);
                const scriptProcessor = inputAudioContext!.createScriptProcessor(4096, 1, 1);
                
                scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                    const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                    const pcmBlob = createBlob(inputData);
                    sessionPromise.then((session) => {
                        session.sendRealtimeInput({ media: pcmBlob });
                    });
                };
                
                source.connect(scriptProcessor);
                scriptProcessor.connect(inputAudioContext!.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
                // Handle text transcription (if enabled, though we mostly use audio)
                // We'll focus on audio output here
                const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                
                if (base64Audio && outputAudioContext) {
                    onAudioPlay(); // Notify UI to animate
                    nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
                    
                    const audioBuffer = await decodeAudioData(
                        decodeBase64(base64Audio),
                        outputAudioContext,
                        24000,
                        1
                    );
                    
                    const source = outputAudioContext.createBufferSource();
                    source.buffer = audioBuffer;
                    source.connect(outputNode);
                    source.addEventListener('ended', () => {
                        sources.delete(source);
                    });
                    
                    source.start(nextStartTime);
                    nextStartTime = nextStartTime + audioBuffer.duration;
                    sources.add(source);
                }

                // Handle interruptions
                if (message.serverContent?.interrupted) {
                    sources.forEach(s => s.stop());
                    sources.clear();
                    nextStartTime = 0;
                }
            },
            onclose: () => {
                console.log("Live Session Closed");
                onClose();
            },
            onerror: (err) => {
                console.error("Live Session Error", err);
                onClose();
            }
        },
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } // Kore, Puck, Charon, Fenrir, Zephyr
            },
            systemInstruction: "You are Chedr TaxPilot. Speak briefly, professionally, and helpfully about taxes.",
        }
    });

    liveSession = sessionPromise;
    return sessionPromise;
};

export const disconnectLiveSession = () => {
    // Note: There isn't a direct .close() on the sessionPromise, 
    // but stopping the contexts and tracks effectively ends our side.
    // The library handles cleanup if we drop the connection logic or if strict closing is supported in future versions.
    // Ideally, we'd call session.close() if exposed.
    
    if (inputAudioContext) {
        inputAudioContext.close();
        inputAudioContext = null;
    }
    if (outputAudioContext) {
        outputAudioContext.close();
        outputAudioContext = null;
    }
    sources.forEach(s => s.stop());
    sources.clear();
    liveSession = null;
};
