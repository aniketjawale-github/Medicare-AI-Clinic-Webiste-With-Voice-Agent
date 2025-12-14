import { useState, useRef, useEffect, useCallback } from 'react';
import { 
  GoogleGenAI, 
  LiveServerMessage, 
  Modality, 
  FunctionDeclaration, 
  Type 
} from '@google/genai';
import { decode, decodeAudioData, createPcmBlob } from '../utils/audioUtils';
import { DOCTORS, SERVICES, INSURANCE_PROVIDERS } from '../constants';
import { isSlotAvailable, saveBooking } from '../utils/storage';

interface UseGeminiLiveProps {
  onStatusChange?: (status: 'disconnected' | 'connecting' | 'connected' | 'error') => void;
}

export function useGeminiLive({ onStatusChange }: UseGeminiLiveProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef<number>(0);

  // --- Tool Definitions ---

  const getDoctorsTool: FunctionDeclaration = {
    name: 'getDoctors',
    description: 'Get a list of all available doctors and their specialties.',
    parameters: { type: Type.OBJECT, properties: {} }
  };

  const recommendDoctorTool: FunctionDeclaration = {
    name: 'recommendDoctor',
    description: 'Analyze patient symptoms and recommend the most appropriate doctor specialist.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        symptoms: { type: Type.STRING, description: 'Description of patient symptoms' }
      },
      required: ['symptoms']
    }
  };

  const getServicesTool: FunctionDeclaration = {
    name: 'getServices',
    description: 'Get a list of medical services provided by the clinic.',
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
    description: 'Book an appointment. Requires doctor name, date, time, and patient details.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        doctorName: { type: Type.STRING, description: 'Name of the doctor' },
        date: { type: Type.STRING, description: 'Date (YYYY-MM-DD)' },
        time: { type: Type.STRING, description: 'Time (HH:MM)' },
        patientName: { type: Type.STRING, description: 'Full name' },
        patientEmail: { type: Type.STRING, description: 'Email address' }
      },
      required: ['doctorName', 'date', 'time']
    }
  };

  // --- Connection Logic ---

  const connect = useCallback(async () => {
    try {
      if (!process.env.API_KEY) throw new Error("API_KEY not set");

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
          systemInstruction: `You are "Medi", the AI receptionist for MediCare Clinic.
          
          Capabilities:
          1. Recommend doctors based on symptoms (use recommendDoctor tool).
          2. Check real-time availability and book slots.
          3. Check insurance eligibility.
          
          Guidelines:
          - If a user says "I have chest pain", use recommendDoctor to find a Cardiologist, then offer their available slots.
          - Be concise.
          - ALWAYS ask for patient name/email before finalizing a booking.
          - Today is ${new Date().toLocaleDateString()}.
          
          Disclaimer: "I am an AI assistant. For medical emergencies, please hang up and dial 911."`,
          tools: [
            { functionDeclarations: [getDoctorsTool, recommendDoctorTool, getServicesTool, checkInsuranceTool, bookAppointmentTool] }
          ]
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            onStatusChange?.('connected');

            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then((session: any) => session.sendRealtimeInput({ media: pcmBlob }));
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
            processorRef.current = processor;
          },
          onmessage: async (msg: LiveServerMessage) => {
            // Audio Output
            const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && audioContextRef.current) {
               setIsSpeaking(true);
               const ctx = audioContextRef.current;
               nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
               
               const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
               const bufferSource = ctx.createBufferSource();
               bufferSource.buffer = buffer;
               bufferSource.connect(ctx.destination);
               bufferSource.onended = () => setTimeout(() => setIsSpeaking(false), 200);
               bufferSource.start(nextStartTimeRef.current);
               nextStartTimeRef.current += buffer.duration;
            }

            // Tool Execution
            if (msg.toolCall) {
              console.log('Tool Call:', msg.toolCall);
              for (const fc of msg.toolCall.functionCalls) {
                let result: any = { error: 'Unknown tool' };
                
                if (fc.name === 'getDoctors') {
                   result = { doctors: DOCTORS.map(d => ({ name: d.name, specialty: d.specialty, availability: d.availability })) };
                } 
                else if (fc.name === 'recommendDoctor') {
                   const symptoms = (fc.args as any).symptoms.toLowerCase();
                   // Simple heuristic logic for the demo (in real app, use vector search or another LLM call)
                   let specialty = 'General Medicine';
                   if (symptoms.includes('heart') || symptoms.includes('chest') || symptoms.includes('breath')) specialty = 'Cardiology';
                   else if (symptoms.includes('skin') || symptoms.includes('rash') || symptoms.includes('itch')) specialty = 'Dermatology';
                   else if (symptoms.includes('bone') || symptoms.includes('joint') || symptoms.includes('knee')) specialty = 'Orthopedics';
                   
                   const docs = DOCTORS.filter(d => d.specialty === specialty);
                   result = { recommendation: `Based on "${symptoms}", we recommend seeing a ${specialty} specialist.`, doctors: docs.map(d => d.name) };
                }
                else if (fc.name === 'checkInsurance') {
                   const provider = INSURANCE_PROVIDERS.find(p => p.name.toLowerCase().includes((fc.args as any).providerName.toLowerCase()));
                   result = { accepted: !!provider?.accepted, details: provider ? (provider.accepted ? 'Accepted' : 'Not accepted') : 'Unknown provider' };
                } 
                else if (fc.name === 'bookAppointment') {
                   const args = fc.args as any;
                   const doctor = DOCTORS.find(d => d.name.toLowerCase().includes(args.doctorName.toLowerCase()));
                   
                   if (!doctor) result = { status: 'error', message: 'Doctor not found.' };
                   else {
                      if (!isSlotAvailable(doctor.id, args.date, args.time)) {
                         result = { status: 'error', message: `Slot ${args.time} is unavailable.` };
                      } else {
                         const booking = {
                           id: Date.now().toString(),
                           doctorId: doctor.id,
                           doctorName: doctor.name,
                           serviceId: 'voice',
                           date: args.date,
                           time: args.time,
                           patientName: args.patientName || 'Voice User',
                           patientEmail: args.patientEmail || 'voice@example.com',
                           status: 'Confirmed' as const,
                           createdAt: Date.now()
                         };
                         saveBooking(booking);
                         result = { status: 'success', message: 'Appointment confirmed.' };
                      }
                   }
                }

                sessionPromise.then((session: any) => {
                  session.sendToolResponse({
                    functionResponses: { id: fc.id, name: fc.name, response: { result } }
                  });
                });
              }
            }
          },
          onclose: () => { setIsConnected(false); onStatusChange?.('disconnected'); },
          onerror: () => { setError("Connection error"); onStatusChange?.('error'); }
        }
      });
      sessionPromiseRef.current = sessionPromise;
    } catch (err: any) {
      setError(err.message || "Failed to connect");
      onStatusChange?.('error');
    }
  }, [onStatusChange]);

  const disconnect = useCallback(() => {
    sessionPromiseRef.current?.then((s: any) => s.close()).catch(() => {});
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    inputContextRef.current?.close();
    audioContextRef.current?.close();
    setIsConnected(false);
    onStatusChange?.('disconnected');
  }, [onStatusChange]);

  return { connect, disconnect, isConnected, isSpeaking, error };
}