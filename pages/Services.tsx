import React from 'react';
import { SERVICES } from '../constants';

export const ServicesPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">Medical Departments</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map(service => (
          <div key={service.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
               <span className="text-4xl">{service.icon}</span>
               <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                 ${service.status === 'Open' ? 'bg-green-100 text-green-700' : 
                   service.status === 'Limited' ? 'bg-yellow-100 text-yellow-700' : 
                   'bg-red-100 text-red-700'}`}>
                 {service.status}
               </span>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">{service.name}</h3>
            <p className="text-slate-500">{service.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};