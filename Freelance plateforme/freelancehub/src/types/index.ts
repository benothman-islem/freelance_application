export type UserRole = 'CLIENT' | 'FREELANCER' | 'ENTERPRISE';

export type ProjectStatus = 'DRAFT' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type ContractStatus = 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'TERMINATED';

export type PaymentStatus = 'PENDING' | 'ESCROW' | 'RELEASED' | 'REFUNDED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  location?: string;
  website?: string;
  phone?: string;
  company?: string;
  title?: string;
  skills?: string[];
  experience?: string;
  hourlyRate?: number;
  portfolio?: string;
  companySize?: string;
  industry?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  budget: number;
  budgetType: string;
  duration?: string;
  skills: string[];
  status: ProjectStatus;
  category: string;
  clientId: string;
  client: User;
  createdAt: Date;
  updatedAt: Date;
}

export interface Contract {
  id: string;
  terms: string;
  startDate: Date;
  endDate?: Date;
  rate: number;
  status: ContractStatus;
  clientId: string;
  freelancerId: string;
  projectId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: string;
  amount: number;
  status: PaymentStatus;
  stripePaymentId?: string;
  contractId: string;
  payerId: string;
  payeeId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  reviewType: string;
  reviewerId: string;
  revieweeId: string;
  contractId: string;
  createdAt: Date;
}