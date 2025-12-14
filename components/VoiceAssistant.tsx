import React, { useState, useEffect } from 'react';
import { useGeminiLive } from '../hooks/useGeminiLive';

export const VoiceAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  
  const { connect, disconnect, isConnected, isSpeaking, error } = useGeminiLive({
    onStatusChange: setStatus
  });

  const handleToggle = () => {
    if (isOpen) {
      disconnect();
      setIsOpen(false);
    } else {
      setIsOpen(true);
      connect();
    }
  };

  const handleClose = () => {
    disconnect();
    setIsOpen(false);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={handleToggle}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-xl transition-all duration-300 ${
          isOpen 
            ? 'bg-red-500 hover:bg-red-600 rotate-45' 
            : 'bg-teal-600 hover:bg-teal-700 hover:scale-105'
        } text-white`}
        aria-label="Toggle Voice Assistant"
      >
        {isOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
        )}
      </button>

      {/* Modal / Panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-fade-in-up">
          <div className="bg-teal-600 p-4 flex justify-between items-center">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
              MediCare Assistant
            </h3>
            <button onClick={handleClose} className="text-teal-100 hover:text-white">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          <div className="p-6 flex flex-col items-center justify-center min-h-[200px] bg-slate-50 relative">
            
            {status === 'connecting' && (
              <div className="text-teal-600 animate-pulse font-medium">Connecting...</div>
            )}

            {status === 'error' && (
               <div className="text-red-500 text-center px-4">
                 <p className="font-bold mb-1">Connection Failed</p>
                 <p className="text-sm">{error || "Please check your API key and try again."}</p>
               </div>
            )}

            {status === 'connected' && (
              <div className="flex flex-col items-center gap-4 w-full">
                {/* Visualizer */}
                <div className="flex items-center gap-2 h-12">
                   {/* Simulated visualizer bars */}
                   {[1,2,3,4,5].map(i => (
                     <div 
                       key={i} 
                       className={`w-2 bg-teal-500 rounded-full transition-all duration-100 ${isSpeaking ? 'wave-bar' : 'h-2'}`}
                       style={{ animationDelay: `${i * 0.1}s` }}
                     />
                   ))}
                </div>
                
                <p className="text-slate-500 font-medium animate-pulse">
                  {isSpeaking ? "AI is speaking..." : "Listening..."}
                </p>

                <p className="text-xs text-slate-400 text-center px-4 mt-4 border-t pt-4 w-full">
                  Try asking: "Is Dr. Sarah available?", "Check Blue Cross insurance", or "Book an appointment".
                </p>
              </div>
            )}
          </div>
          
          <div className="bg-slate-100 p-3 text-center">
             <p className="text-[10px] text-slate-500 leading-tight">
               DISCLAIMER: Automated assistant. Does not replace professional medical advice. In emergencies call 911.
             </p>
          </div>
        </div>
      )}
    </>
  );
};