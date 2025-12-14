import { Booking } from '../types';

const STORAGE_KEY = 'medicare_bookings';
const EVENT_KEY = 'medicare_data_update';

export function getBookings(): Booking[] {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveBooking(booking: Booking): void {
  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  triggerUpdate();
}

export function updateBookingStatus(id: string, status: 'Confirmed' | 'Cancelled'): void {
  const bookings = getBookings();
  const index = bookings.findIndex(b => b.id === id);
  if (index !== -1) {
    bookings[index].status = status;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    triggerUpdate();
  }
}

export function isSlotAvailable(doctorId: string, date: string, time: string): boolean {
  const bookings = getBookings();
  return !bookings.some(
    (b) => 
      b.doctorId === doctorId && 
      b.date === date && 
      b.time === time && 
      b.status === 'Confirmed'
  );
}

// REAL-TIME SYNC ENGINE
// Dispatches event so all active hooks (Dashboard, BookingForm) update instantly
function triggerUpdate() {
  window.dispatchEvent(new Event(EVENT_KEY));
  // Also dispatch storage event for cross-tab sync simulation in same browser
  window.dispatchEvent(new StorageEvent('storage', {
    key: STORAGE_KEY,
    newValue: localStorage.getItem(STORAGE_KEY)
  }));
}

export function subscribeToUpdates(callback: () => void): () => void {
  window.addEventListener(EVENT_KEY, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(EVENT_KEY, callback);
    window.removeEventListener('storage', callback);
  };
}

// Helper to simulate email sending
export async function sendConfirmationEmail(booking: Booking): Promise<void> {
  return new Promise((resolve) => {
    console.log("Sending email...");
    setTimeout(() => {
      console.log(`
      ----------------------------------------------------
      📧 EMAIL SENT TO: ${booking.patientEmail}
      ----------------------------------------------------
      Subject: Appointment Confirmation - MediCare AI Clinic
      
      Dear ${booking.patientName},
      
      Your appointment has been confirmed!
      
      Doctor: ${booking.doctorName}
      Date:   ${booking.date}
      Time:   ${booking.time}
      
      Please arrive 10 minutes early.
      ----------------------------------------------------
      `);
      resolve();
    }, 1500); 
  });
}