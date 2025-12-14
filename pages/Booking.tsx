import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DOCTORS, SERVICES } from '../constants';
import { isSlotAvailable, saveBooking, sendConfirmationEmail } from '../utils/storage';
import { Booking } from '../types';

export const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const preSelectedDocId = searchParams.get('doctor');

  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    serviceId: '',
    doctorId: preSelectedDocId || '',
    date: new Date().toISOString().split('T')[0], // Default to today
    time: '',
    name: '',
    email: ''
  });

  const selectedDoctor = DOCTORS.find(d => d.id === formData.doctorId);
  
  // Calculate available slots based on storage
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);

  useEffect(() => {
    if (selectedDoctor && formData.date) {
      const slots = selectedDoctor.availability.filter(time => 
        isSlotAvailable(selectedDoctor.id, formData.date, time)
      );
      setAvailableSlots(slots);
      
      // Reset time if currently selected time is no longer available
      if (formData.time && !slots.includes(formData.time)) {
        setFormData(prev => ({ ...prev, time: '' }));
      }
    } else {
      setAvailableSlots([]);
    }
  }, [selectedDoctor, formData.date, formData.doctorId]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctor) return;

    setIsProcessing(true);

    // Double check availability
    if (!isSlotAvailable(formData.doctorId, formData.date, formData.time)) {
      alert("Sorry, this slot was just booked! Please select another time.");
      setIsProcessing(false);
      // Refresh slots
      const slots = selectedDoctor.availability.filter(time => 
        isSlotAvailable(selectedDoctor.id, formData.date, time)
      );
      setAvailableSlots(slots);
      setFormData(prev => ({ ...prev, time: '' }));
      return;
    }

    const newBooking: Booking = {
      id: Date.now().toString(),
      doctorId: formData.doctorId,
      doctorName: selectedDoctor.name,
      serviceId: formData.serviceId,
      date: formData.date,
      time: formData.time,
      patientName: formData.name,
      patientEmail: formData.email,
      status: 'Confirmed',
      createdAt: Date.now()
    };

    // 1. Save Booking
    saveBooking(newBooking);

    // 2. Simulate Sending Email
    await sendConfirmationEmail(newBooking);

    // 3. Complete
    setIsProcessing(false);
    setStep(2);
  };

  if (step === 2) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg border border-green-100 text-center animate-fade-in-up">
           <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">✓</div>
           <h2 className="text-2xl font-bold text-slate-800 mb-2">Booking Confirmed!</h2>
           <p className="text-slate-600 mb-6">
             Your appointment with <strong>{selectedDoctor?.name}</strong> on <strong>{formData.date} at {formData.time}</strong> has been secured.
           </p>
           <div className="bg-slate-50 p-4 rounded-lg mb-6 text-sm text-slate-500">
             An email confirmation has been sent to <span className="font-semibold text-slate-700">{formData.email}</span>.
           </div>
           <button onClick={() => { setStep(1); setFormData({...formData, time: ''}); }} className="text-teal-600 hover:underline">Book another</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 flex justify-center">
      <div className="max-w-2xl w-full">
        <h1 className="text-3xl font-bold text-slate-800 mb-8 text-center">Book an Appointment</h1>
        
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 space-y-6 relative">
           
           {isProcessing && (
             <div className="absolute inset-0 bg-white/80 z-10 flex flex-col items-center justify-center rounded-2xl">
                <div className="w-10 h-10 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin mb-4"></div>
                <p className="text-teal-800 font-bold">Processing Booking...</p>
                <p className="text-sm text-teal-600">Sending confirmation email to {formData.email}</p>
             </div>
           )}

           <div className="grid md:grid-cols-2 gap-6">
             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Service</label>
               <select 
                 required
                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white"
                 value={formData.serviceId}
                 onChange={e => setFormData({...formData, serviceId: e.target.value})}
               >
                 <option value="">Select Service</option>
                 {SERVICES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
               </select>
             </div>

             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Doctor</label>
               <select 
                 required
                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white"
                 value={formData.doctorId}
                 onChange={e => setFormData({...formData, doctorId: e.target.value})}
               >
                 <option value="">Select Doctor</option>
                 {DOCTORS.map(d => <option key={d.id} value={d.id}>{d.name} ({d.specialty})</option>)}
               </select>
             </div>

             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
               <input 
                  type="date" 
                  required
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
               />
             </div>

             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">
                 Time 
                 {selectedDoctor && formData.date && availableSlots.length === 0 && <span className="text-red-500 text-xs ml-2">(Fully Booked)</span>}
               </label>
               <select 
                 required
                 disabled={!selectedDoctor || !formData.date || availableSlots.length === 0}
                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white disabled:bg-slate-100"
                 value={formData.time}
                 onChange={e => setFormData({...formData, time: e.target.value})}
               >
                 <option value="">
                   {!selectedDoctor ? 'Select Doctor First' : 
                    !formData.date ? 'Select Date First' :
                    availableSlots.length === 0 ? 'No Slots Available' : 'Select Time'}
                 </option>
                 {availableSlots.map(t => <option key={t} value={t}>{t}</option>)}
               </select>
             </div>
           </div>

           <div className="border-t border-slate-100 pt-6">
             <h3 className="text-lg font-bold text-slate-800 mb-4">Patient Details</h3>
             <div className="grid md:grid-cols-2 gap-6">
               <input 
                 type="text" 
                 placeholder="Full Name" 
                 required
                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                 value={formData.name}
                 onChange={e => setFormData({...formData, name: e.target.value})}
               />
               <input 
                 type="email" 
                 placeholder="Email Address" 
                 required
                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                 value={formData.email}
                 onChange={e => setFormData({...formData, email: e.target.value})}
               />
             </div>
           </div>

           <button 
             type="submit" 
             disabled={isProcessing}
             className="w-full bg-teal-600 text-white font-bold py-4 rounded-xl hover:bg-teal-700 transition-colors shadow-lg shadow-teal-200 mt-4 disabled:bg-teal-400"
           >
             {isProcessing ? 'Processing...' : 'Confirm Appointment'}
           </button>
        </form>
      </div>
    </div>
  );
};