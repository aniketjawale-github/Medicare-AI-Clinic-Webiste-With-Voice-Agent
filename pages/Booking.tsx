import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DOCTORS, SERVICES } from '../constants';

export const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const preSelectedDocId = searchParams.get('doctor');

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    serviceId: '',
    doctorId: preSelectedDocId || '',
    date: '',
    time: '',
    name: '',
    email: ''
  });

  const selectedDoctor = DOCTORS.find(d => d.id === formData.doctorId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
    // In a real app, POST to backend here
  };

  if (step === 2) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg border border-green-100 text-center">
           <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">✓</div>
           <h2 className="text-2xl font-bold text-slate-800 mb-2">Booking Confirmed!</h2>
           <p className="text-slate-600 mb-6">
             Your appointment with <strong>{selectedDoctor?.name || 'the doctor'}</strong> has been scheduled for <strong>{formData.date} at {formData.time}</strong>.
           </p>
           <button onClick={() => setStep(1)} className="text-teal-600 hover:underline">Book another</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 flex justify-center">
      <div className="max-w-2xl w-full">
        <h1 className="text-3xl font-bold text-slate-800 mb-8 text-center">Book an Appointment</h1>
        
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 space-y-6">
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
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
               />
             </div>

             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
               <select 
                 required
                 disabled={!selectedDoctor}
                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white disabled:bg-slate-100"
                 value={formData.time}
                 onChange={e => setFormData({...formData, time: e.target.value})}
               >
                 <option value="">Select Time</option>
                 {selectedDoctor?.availability.map(t => <option key={t} value={t}>{t}</option>)}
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
             className="w-full bg-teal-600 text-white font-bold py-4 rounded-xl hover:bg-teal-700 transition-colors shadow-lg shadow-teal-200 mt-4"
           >
             Confirm Appointment
           </button>
        </form>
      </div>
    </div>
  );
};