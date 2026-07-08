export type Role = 'ABORDAGEM' | 'CASA' | 'GESTAO' | 'ADMIN';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  shelterId: string | null;
  mustChangePassword?: boolean;
}

export interface DashboardSummary {
  approachesToday: number;
  approachesMonth: number;
  approachesYear: number;
  newPersonsMonth: number;
  totalPersons: number;
  referralsTotal: number;
  referralsConfirmedRate: number;
  networkOccupancyRate: number;
  occupied: number;
  capacity: number;
  criticalShelters: number;
}

export interface ShelterOccupancy {
  id: string;
  name: string;
  targetProfile: string[];
  totalCapacity: number;
  currentOccupancy: number;
  availableSpots: number;
  occupancyRate: number;
  isCritical: boolean;
  latitude: number | null;
  longitude: number | null;
}

export interface HeatPoint {
  lat: number;
  lng: number;
  weight: number;
}

export interface NameValue {
  label: string;
  value: number;
  pct?: number;
}

export interface Demographics {
  gender: NameValue[];
  ethnicity: NameValue[];
  education: NameValue[];
  nationality: NameValue[];
  ageGroups: NameValue[];
}

export interface Partner {
  id: string;
  legalName: string;
  cnpj: string;
  sector: string;
  openPositions: number;
  hiredCount: number;
  contactName: string | null;
  contactPhone: string | null;
  serviceTypes: string[];
  status: 'ATIVA' | 'ANALISE' | 'INATIVA';
}

export interface Person {
  id: string;
  name: string;
  cpf: string | null;
  gender: string;
  birthDate: string | null;
  nationality: string | null;
  region: string | null;
}
