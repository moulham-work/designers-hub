
export enum UserRole {
  DESIGNER = 'DESIGNER',
  BRAND_OWNER = 'BRAND_OWNER',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  points?: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  company?: string;
  associatedBrandId?: string;
}

export interface Project {
  id: string;
  name: string;
  clientName: string;
  status: 'Draft' | 'Active' | 'Completed';
  itemsCount: number;
  totalEstimated: number;
  items?: ProjectItem[];
}

export interface ProjectItem {
  id: string;
  name: string;
  brandName: string;
  price: number;
  image: string;
}

export interface Brand {
  id: string;
  name: string;
  logo: string;
  category: string;
  description: string;
  floor: string;
}

export interface Invoice {
  id: string;
  brandId: string;
  brandName: string;
  designerId: string;
  designerName: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Cancelled';
  items: string[];
  commissionRate: number;
  commissionAmount: number;
  commissionStatus: 'Pending' | 'Available' | 'PaidOut';
  commissionBreakdown?: string;
  paymentMethod?: 'Cash' | 'Bank Transfer' | 'Check' | 'Online';
  paymentProofUrl?: string;
  paymentDate?: string;
}

export interface CommissionRule {
  id: string;
  type: 'Tier' | 'Category' | 'Volume' | 'Custom';
  target: string;
  percentage: number;
  formula: string;
  description: string;
  isActive: boolean;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  image: string;
}
