import React from 'react';
import { NavLink } from 'react-router-dom';
import { VoiceAssistant } from './VoiceAssistant';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navLinkClass = ({ isActive }: { isActive: boolean }) => 
    `text-sm font-medium transition-colors ${isActive ? 'text-teal-600 font-bold' : 'text-slate-600 hover:text-teal-600'}`;

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">+</div>
            <span className="text-xl font-bold text-slate-800 tracking-tight">MediCare</span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <NavLink to="/" className={navLinkClass}>Home</NavLink>
            <NavLink to="/services" className={navLinkClass}>Services</NavLink>
            <NavLink to="/doctors" className={navLinkClass}>Doctors</NavLink>
            <NavLink to="/insurance" className={navLinkClass}>Insurance</NavLink>
            <NavLink to="/booking" className={navLinkClass}>Book Now</NavLink>
          </nav>
          
          {/* Mobile Menu Placeholder - keeping simple for prompt */}
          <div className="md:hidden text-slate-500">Menu</div>
        </div>
      </header>

      <main className="flex-grow">
        {children}
      </main>

      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="container mx-auto px-4 grid md:grid-cols-4 gap-8">
          <div>
             <h4 className="text-white font-bold mb-4">MediCare Clinic</h4>
             <p className="text-sm">Providing world-class healthcare with a personal touch and advanced AI assistance.</p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white">About Us</a></li>
              <li><a href="#" className="hover:text-white">Careers</a></li>
              <li><a href="#" className="hover:text-white">Patient Portal</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
               <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
               <li><a href="#" className="hover:text-white">Terms of Service</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Emergency</h4>
            <p className="text-2xl font-bold text-red-500">911</p>
            <p className="text-sm mt-2">For urgent medical assistance.</p>
          </div>
        </div>
      </footer>

      <VoiceAssistant />
    </div>
  );
};