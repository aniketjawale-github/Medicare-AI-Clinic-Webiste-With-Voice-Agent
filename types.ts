export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  availability: string[];
  image: string;
  rating: number;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  status: 'Open' | 'Limited' | 'Closed';
  icon: string;
}

export interface InsuranceProvider {
  id: string;
  name: string;
  accepted: boolean;
}

export enum Page {
  HOME = 'HOME',
  SERVICES = 'SERVICES',
  DOCTORS = 'DOCTORS',
  BOOKING = 'BOOKING',
  INSURANCE = 'INSURANCE',
  CONTACT = 'CONTACT',
  DASHBOARD = 'DASHBOARD',
  ADMIN = 'ADMIN',
  LOGIN = 'LOGIN'
}

export interface AppointmentDraft {
  doctorId?: string;
  serviceId?: string;
  date?: string;
  time?: string;
  patientName?: string;
}

export interface Booking {
  id: string;
  doctorId: string;
  doctorName: string;
  serviceId: string;
  date: string;
  time: string;
  patientName: string;
  patientEmail: string;
  status: 'Confirmed' | 'Cancelled';
  createdAt: number;
}

export interface User {
  id: string;
  username: string;
  role: 'ADMIN' | 'USER';
  token: string;
}