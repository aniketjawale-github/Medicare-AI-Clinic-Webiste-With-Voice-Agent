import { Doctor, Service, InsuranceProvider } from './types';

export const DOCTORS: Doctor[] = [
  {
    id: 'dr-1',
    name: 'Dr. Sarah Chen',
    specialty: 'Cardiology',
    availability: ['09:00', '10:00', '14:00', '15:30'],
    image: 'https://picsum.photos/200/200?random=1',
    rating: 4.9
  },
  {
    id: 'dr-2',
    name: 'Dr. James Wilson',
    specialty: 'Dermatology',
    availability: ['11:00', '13:00', '16:00'],
    image: 'https://picsum.photos/200/200?random=2',
    rating: 4.8
  },
  {
    id: 'dr-3',
    name: 'Dr. Emily Brooks',
    specialty: 'Orthopedics',
    availability: ['09:30', '10:30', '11:30'],
    image: 'https://picsum.photos/200/200?random=3',
    rating: 4.7
  },
  {
    id: 'dr-4',
    name: 'Dr. Michael Chang',
    specialty: 'General Medicine',
    availability: ['08:00', '08:30', '12:00', '15:00'],
    image: 'https://picsum.photos/200/200?random=4',
    rating: 4.9
  }
];

export const SERVICES: Service[] = [
  {
    id: 'srv-1',
    name: 'Cardiology',
    description: 'Heart health checks, ECG, and consultation.',
    status: 'Open',
    icon: '❤️'
  },
  {
    id: 'srv-2',
    name: 'Dermatology',
    description: 'Skin care, acne treatment, and screening.',
    status: 'Open',
    icon: '🧴'
  },
  {
    id: 'srv-3',
    name: 'Orthopedics',
    description: 'Bone, joint, and muscle care.',
    status: 'Limited',
    icon: '🦴'
  },
  {
    id: 'srv-4',
    name: 'Pediatrics',
    description: 'Medical care for infants, children, and adolescents.',
    status: 'Closed',
    icon: '👶'
  },
  {
    id: 'srv-5',
    name: 'General Checkup',
    description: 'Annual physicals and preventative care.',
    status: 'Open',
    icon: '🩺'
  }
];

export const INSURANCE_PROVIDERS: InsuranceProvider[] = [
  { id: 'ins-1', name: 'Blue Cross Blue Shield', accepted: true },
  { id: 'ins-2', name: 'Aetna', accepted: true },
  { id: 'ins-3', name: 'Cigna', accepted: true },
  { id: 'ins-4', name: 'UnitedHealthcare', accepted: true },
  { id: 'ins-5', name: 'Humana', accepted: false },
  { id: 'ins-6', name: 'Kaiser Permanente', accepted: false }
];