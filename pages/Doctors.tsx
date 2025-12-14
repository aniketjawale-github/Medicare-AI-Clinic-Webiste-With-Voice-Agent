import React from 'react';
import { DOCTORS } from '../constants';
import { Link } from 'react-router-dom';

export const DoctorsPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">Our Specialists</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {DOCTORS.map(doctor => (
          <div key={doctor.id} className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col">
            <div className="h-48 overflow-hidden bg-slate-100">
              <img src={doctor.image} alt={doctor.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-slate-800">{doctor.name}</h3>
                <span className="flex items-center text-yellow-500 font-bold text-sm">
                   ⭐ {doctor.rating}
                </span>
              </div>
              <p className="text-teal-600 font-medium mb-4">{doctor.specialty}</p>
              
              <div className="mt-auto">
                 <p className="text-xs text-slate-400 mb-2 font-semibold uppercase">Next Available Slots:</p>
                 <div className="flex gap-2 flex-wrap mb-6">
                    {doctor.availability.slice(0, 3).map(slot => (
                      <span key={slot} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded">
                        {slot}
                      </span>
                    ))}
                 </div>
                 <Link 
                   to={`/booking?doctor=${doctor.id}`} 
                   className="block w-full text-center bg-slate-900 text-white py-2 rounded-lg font-medium hover:bg-slate-800 transition-colors"
                 >
                   Book Appointment
                 </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};