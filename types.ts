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
  CONTACT = 'CONTACT'
}

export interface AppointmentDraft {
  doctorId?: string;
  serviceId?: string;
  date?: string;
  time?: string;
  patientName?: string;
}