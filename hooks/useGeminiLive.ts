import { useState, useRef, useEffect, useCallback } from 'react';
import { 
  GoogleGenAI, 
  LiveServerMessage, 
  Modality, 
  FunctionDeclaration, 
  Type, 
  Schema 
} from '@google/genai';
import { decode, decodeAudioData, createPcmBlob } from '../utils/audioUtils';
import { DOCTORS, SERVICES, INSURANCE_PROVIDERS } from '../constants';

interface UseGeminiLiveProps {
  onStatusChange?: (status: 'disconnected' | 'connecting' | 'connected' | 'error') => void;
}

export function useGeminiLive({ onStatusChange }: UseGeminiLiveProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false); // Model is speaking
  const [error, setError] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);

  // --- Tool Definitions ---

  const getDoctorsTool: FunctionDeclaration = {
    name: 'getDoctors',
    description: 'Get a list of all available doctors and their specialties.',
    parameters: { type: Type.OBJECT, properties: {} }
  };

  const getServicesTool: FunctionDeclaration = {
    name: 'getServices',
    description: 'Get a list of medical services provided by the clinic and their status.',
    parameters: { type: Type.OBJECT, properties: {} }
  };

  const checkInsuranceTool: FunctionDeclaration = {
    name: 'checkInsurance',
    description: 'Check if a specific insurance provider is accepted.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        providerName: { type: Type.STRING, description: 'The name of the insurance company' }
      },
      required: ['providerName']
    }
  };

  const bookAppointmentTool: FunctionDeclaration = {
    name: 'bookAppointment',
    description: 'Book an appointment with a doctor.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        doctorName: { type: Type.STRING, description: 'Name of the doctor' },
        date: { type: Type.STRING, description: 'Date of appointment (YYYY-MM-DD)' },
        time: { type: Type.STRING, description: 'Time of appointment (HH:MM)' }
      },
      required: ['doctorName', 'date', 'time']
    }
  };

  // --- Connection Logic ---

  const connect = useCallback(async () => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY not set");
      }

      onStatusChange?.('connecting');
      setError(null);

      // Audio Setup
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      inputContextRef.current = inputCtx;
      
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;
      nextStartTimeRef.current = 0;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: `You are a helpful, professional, and calm medical receptionist for "MediCare AI Clinic". 
          Your goal is to assist patients with booking appointments, checking insurance, and providing info about services.
          
          Guidelines:
          1. Be concise and polite.
          2. Use the provided tools to fetch real data.
          3. DO NOT provide medical diagnoses or prescriptions. If a user asks for medical advice, gently remind them you are an assistant and they should see a doctor.
          4. Today's date is ${new Date().toLocaleDateString()}.
          
          Disclaimer to keep in mind: "This assistant provides general information only and does not replace professional medical advice."
          `,
          tools: [
            { functionDeclarations: [getDoctorsTool, getServicesTool, checkInsuranceTool, bookAppointmentTool] }
          ]
        },
        callbacks: {
          onopen: () => {
            console.log('Gemini Live Connected');
            setIsConnected(true);
            onStatusChange?.('connected');

            // Start Audio Streaming
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then((session: any) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
            
            sourceRef.current = source;
            processorRef.current = processor;
          },
          onmessage: async (msg: LiveServerMessage) => {
            // Handle Audio
            const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && audioContextRef.current) {
               setIsSpeaking(true);
               const ctx = audioContextRef.current;
               nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
               
               const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
               const bufferSource = ctx.createBufferSource();
               bufferSource.buffer = buffer;
               bufferSource.connect(ctx.destination);
               
               bufferSource.onended = () => {
                 // Very rough check for stopped speaking, in a real app use a counter
                 setTimeout(() => setIsSpeaking(false), 200); 
               };

               bufferSource.start(nextStartTimeRef.current);
               nextStartTimeRef.current += buffer.duration;
            }

            // Handle Tool Calls
            if (msg.toolCall) {
              console.log('Tool Call Received:', msg.toolCall);
              for (const fc of msg.toolCall.functionCalls) {
                let result: any = { error: 'Unknown tool' };
                
                if (fc.name === 'getDoctors') {
                   result = { doctors: DOCTORS.map(d => ({ name: d.name, specialty: d.specialty, availability: d.availability })) };
                } else if (fc.name === 'getServices') {
                   result = { services: SERVICES.map(s => ({ name: s.name, status: s.status })) };
                } else if (fc.name === 'checkInsurance') {
                   const provider = INSURANCE_PROVIDERS.find(p => p.name.toLowerCase().includes((fc.args as any).providerName.toLowerCase()));
                   result = { 
                     provider: (fc.args as any).providerName, 
                     accepted: !!provider?.accepted,
                     details: provider ? (provider.accepted ? 'Accepted' : 'Not accepted at this time') : 'Unknown provider, please contact front desk.' 
                   };
                } else if (fc.name === 'bookAppointment') {
                   result = { 
                     status: 'success', 
                     message: `Appointment confirmed with ${(fc.args as any).doctorName} on ${(fc.args as any).date} at ${(fc.args as any).time}.`
                   };
                }

                sessionPromise.then((session: any) => {
                  session.sendToolResponse({
                    functionResponses: {
                      id: fc.id,
                      name: fc.name,
                      response: { result }
                    }
                  });
                });
              }
            }
          },
          onclose: () => {
            console.log('Gemini Live Closed');
            setIsConnected(false);
            onStatusChange?.('disconnected');
          },
          onerror: (err) => {
            console.error('Gemini Live Error:', err);
            setError("Connection error");
            onStatusChange?.('error');
          }
        }
      });

      sessionPromiseRef.current = sessionPromise;

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to connect");
      onStatusChange?.('error');
    }
  }, [onStatusChange]);

  const disconnect = useCallback(() => {
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then((session: any) => {
        session.close();
      }).catch(() => {}); // Ignore close errors
    }
    
    // Cleanup Audio
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (processorRef.current) processorRef.current.disconnect();
    if (sourceRef.current) sourceRef.current.disconnect();
    if (inputContextRef.current) inputContextRef.current.close();
    if (audioContextRef.current) audioContextRef.current.close();
    
    setIsConnected(false);
    onStatusChange?.('disconnected');
  }, [onStatusChange]);

  return {
    connect,
    disconnect,
    isConnected,
    isSpeaking,
    error
  };
}