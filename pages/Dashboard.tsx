import React, { useEffect, useState } from 'react';
import { getBookings } from '../utils/storage';
import { Booking } from '../types';

export const Dashboard: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    // Initial load
    setBookings(getBookings().sort((a, b) => b.createdAt - a.createdAt));

    // Poll for changes (simple way to update dashboard when new bookings happen via voice or other tabs)
    const interval = setInterval(() => {
       setBookings(getBookings().sort((a, b) => b.createdAt - a.createdAt));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
        <div className="bg-white px-4 py-2 rounded-lg border shadow-sm">
          <span className="text-slate-500 text-sm">Total Bookings:</span>
          <span className="ml-2 font-bold text-teal-600 text-xl">{bookings.length}</span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Patient</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Doctor</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Date & Time</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Status</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-sm">Email Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No bookings found. Book an appointment to see it here.
                  </td>
                </tr>
              ) : (
                bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-800">{booking.patientName}</p>
                      <p className="text-xs text-slate-500">{booking.patientEmail}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-700">{booking.doctorName}</td>
                    <td className="px-6 py-4">
                       <div className="flex flex-col">
                         <span className="font-medium text-slate-800">{booking.date}</span>
                         <span className="text-xs text-slate-500 bg-slate-100 w-fit px-1.5 py-0.5 rounded mt-1">{booking.time}</span>
                       </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 flex items-center gap-2">
                       <span className="text-green-500">✓</span> Sent
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};