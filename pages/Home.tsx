import React from 'react';
import { Link } from 'react-router-dom';

const ActionCard: React.FC<{ title: string; desc: string; icon: string; to: string; color: string }> = ({ title, desc, icon, to, color }) => (
  <Link to={to} className="group block bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all hover:-translate-y-1">
    <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
    <p className="text-slate-500 text-sm">{desc}</p>
  </Link>
);

export const Home: React.FC = () => {
  return (
    <div className="space-y-12 pb-12">
      {/* Hero */}
      <section className="bg-teal-600 text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">Healthcare Reimagined.</h1>
          <p className="text-teal-100 text-xl mb-10 max-w-2xl mx-auto">Experience the future of medical care with our AI-powered booking system and world-class specialists.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/booking" className="bg-white text-teal-700 px-8 py-3 rounded-full font-bold hover:bg-teal-50 transition-colors shadow-lg">
              Book Appointment
            </Link>
            <Link to="/doctors" className="bg-teal-700 text-white border border-teal-500 px-8 py-3 rounded-full font-bold hover:bg-teal-800 transition-colors">
              Find a Doctor
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="container mx-auto px-4 -mt-10 relative z-20">
        <div className="grid md:grid-cols-4 gap-6">
          <ActionCard 
            title="Book Visit" 
            desc="Schedule a consultation" 
            icon="📅" 
            to="/booking" 
            color="bg-blue-100 text-blue-600" 
          />
          <ActionCard 
            title="Find Doctor" 
            desc="Specialists by department" 
            icon="👨‍⚕️" 
            to="/doctors" 
            color="bg-green-100 text-green-600" 
          />
          <ActionCard 
            title="Insurance" 
            desc="Check your coverage" 
            icon="🛡️" 
            to="/insurance" 
            color="bg-purple-100 text-purple-600" 
          />
          <div className="bg-gradient-to-br from-teal-500 to-emerald-600 p-6 rounded-2xl shadow-sm text-white cursor-default">
             <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl mb-4 backdrop-blur-sm">
                🎙️
             </div>
             <h3 className="text-lg font-bold mb-2">Voice Assistant</h3>
             <p className="text-teal-100 text-sm">Click the mic button in the bottom corner to talk to our AI receptionist.</p>
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-12 items-center">
           <div className="flex-1 space-y-6">
              <h2 className="text-3xl font-bold text-slate-800">Why Choose MediCare?</h2>
              <ul className="space-y-4">
                {[
                  "Top-rated specialists in 20+ departments",
                  "24/7 AI Voice Assistant for instant queries",
                  "Integrated insurance verification",
                  "State-of-the-art diagnostic facilities"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-600">
                    <span className="w-6 h-6 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-sm">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
           </div>
           <div className="flex-1 h-64 bg-slate-200 rounded-3xl overflow-hidden relative">
              <img src="https://picsum.photos/800/600" alt="Hospital Interior" className="w-full h-full object-cover" />
           </div>
        </div>
      </section>
    </div>
  );
};