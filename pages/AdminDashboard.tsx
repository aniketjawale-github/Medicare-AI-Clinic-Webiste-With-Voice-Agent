import React, { useEffect, useState } from 'react';
import { getBookings, subscribeToUpdates, updateBookingStatus } from '../utils/storage';
import { Booking } from '../types';
import { generateDailyReport } from '../utils/aiInsights';
import { DOCTORS } from '../constants';
import { logout } from '../utils/auth';

export const AdminDashboard: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [activeTab, setActiveTab] = useState<'bookings' | 'insights'>('bookings');

  // Real-time listener
  useEffect(() => {
    setBookings(getBookings().sort((a, b) => b.createdAt - a.createdAt));
    const unsubscribe = subscribeToUpdates(() => {
      setBookings(getBookings().sort((a, b) => b.createdAt - a.createdAt));
    });
    return unsubscribe;
  }, []);

  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    const report = await generateDailyReport(bookings, DOCTORS);
    setAiReport(report);
    setGeneratingReport(false);
  };

  const handleCancel = (id: string) => {
    if (window.confirm('Are you sure you want to cancel this booking? The patient will be notified.')) {
      updateBookingStatus(id, 'Cancelled');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8 bg-slate-900 text-white p-6 rounded-2xl shadow-lg">
        <div>
          <h1 className="text-2xl font-bold">Admin Command Center</h1>
          <p className="text-slate-400 text-sm">Real-time System Monitor</p>
        </div>
        <button onClick={logout} className="px-4 py-2 bg-red-500/20 text-red-200 rounded hover:bg-red-500/30 transition-colors text-sm font-medium">
          Sign Out
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <button 
          onClick={() => setActiveTab('bookings')}
          className={`px-6 py-2 rounded-full font-bold transition-all ${activeTab === 'bookings' ? 'bg-teal-600 text-white shadow-lg' : 'bg-white text-slate-600 border'}`}
        >
          Live Bookings
        </button>
        <button 
          onClick={() => setActiveTab('insights')}
          className={`px-6 py-2 rounded-full font-bold transition-all ${activeTab === 'insights' ? 'bg-purple-600 text-white shadow-lg' : 'bg-white text-slate-600 border'}`}
        >
          AI Analytics
        </button>
      </div>

      {activeTab === 'bookings' && (
        <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden animate-fade-in-up">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Patient</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Doctor</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Slot</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map(b => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="font-bold">{b.patientName}</div>
                    <div className="text-xs text-slate-400">{b.patientEmail}</div>
                  </td>
                  <td className="px-6 py-4 text-sm">{b.doctorName}</td>
                  <td className="px-6 py-4 text-sm font-mono">{b.date} @ {b.time}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${b.status === 'Confirmed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {b.status === 'Confirmed' && (
                      <button 
                        onClick={() => handleCancel(b.id)}
                        className="text-red-500 hover:text-red-700 text-xs font-bold border border-red-200 px-3 py-1 rounded hover:bg-red-50"
                      >
                        CANCEL
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="grid md:grid-cols-2 gap-8 animate-fade-in-up">
          <div className="bg-white p-6 rounded-xl shadow border border-slate-200">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="text-purple-600">✨</span> Gemini AI Insights
            </h3>
            <p className="text-slate-500 text-sm mb-6">
              Generate a comprehensive daily report analyzing patient volume, doctor utilization, and operational efficiency.
            </p>
            <button 
              onClick={handleGenerateReport}
              disabled={generatingReport}
              className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-lg shadow-purple-200 disabled:opacity-50"
            >
              {generatingReport ? 'Analyzing Data...' : 'Generate Daily Report'}
            </button>
          </div>

          {aiReport && (
            <div className="bg-gradient-to-br from-purple-50 to-white p-6 rounded-xl shadow border border-purple-100">
              <h4 className="text-sm font-bold text-purple-800 uppercase tracking-wide mb-4">Executive Summary</h4>
              <div 
                className="prose prose-sm prose-purple max-w-none text-slate-700"
                dangerouslySetInnerHTML={{ __html: aiReport }} 
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};