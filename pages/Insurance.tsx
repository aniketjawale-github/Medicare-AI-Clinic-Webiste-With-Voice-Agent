import React, { useState } from 'react';
import { INSURANCE_PROVIDERS } from '../constants';

export const InsurancePage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<{ found: boolean; provider?: any } | null>(null);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const provider = INSURANCE_PROVIDERS.find(p => p.name.toLowerCase().includes(query.toLowerCase()));
    setResult({ found: !!provider, provider });
  };

  return (
    <div className="container mx-auto px-4 py-12 flex justify-center">
      <div className="w-full max-w-lg">
        <h1 className="text-3xl font-bold text-slate-800 mb-2 text-center">Insurance Check</h1>
        <p className="text-slate-500 text-center mb-8">Verify if we accept your provider instantly.</p>

        <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100">
           <form onSubmit={handleCheck} className="space-y-4">
             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Provider Name</label>
               <input 
                 type="text" 
                 value={query}
                 onChange={(e) => setQuery(e.target.value)}
                 placeholder="e.g. Blue Cross" 
                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
               />
             </div>
             <button 
                type="submit"
                className="w-full bg-teal-600 text-white font-bold py-3 rounded-lg hover:bg-teal-700 transition-colors"
             >
               Check Eligibility
             </button>
           </form>

           {result && (
             <div className={`mt-6 p-4 rounded-lg border flex items-start gap-3 ${result.provider?.accepted ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                <div className="text-2xl">{result.provider?.accepted ? '✅' : '❌'}</div>
                <div>
                   <h4 className="font-bold">{result.provider ? result.provider.name : 'Provider Not Found'}</h4>
                   <p className="text-sm mt-1">
                     {result.provider 
                       ? (result.provider.accepted ? 'Accepted. You are eligible for coverage.' : 'Not currently accepted.') 
                       : 'We could not find this provider in our system. Please call support.'}
                   </p>
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};