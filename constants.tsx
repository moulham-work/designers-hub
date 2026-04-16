
import { Brand, Invoice, Reward, User, UserRole, Project } from './types';

export const MOCK_PROJECTS: Project[] = [
  { id: 'p1', name: 'Downtown Penthouse', clientName: 'Zaid Salem', status: 'Active', itemsCount: 12, totalEstimated: 45000 },
  { id: 'p2', name: 'Modern Villa - Jumeirah', clientName: 'Sarah Ahmed', status: 'Draft', itemsCount: 5, totalEstimated: 12000 },
];

export const DESIGNER_USER: User = {
  id: 'd1',
  name: 'Ahmed Al-Farsi',
  email: 'ahmed@designstudio.com',
  role: UserRole.DESIGNER,
  avatar: 'https://picsum.photos/id/64/200/200',
  points: 4500,
  tier: 'Gold',
  company: 'Modern Spaces Ltd'
};

export const BRAND_OWNER_USER: User = {
  id: 'bo1',
  name: 'Marcello Rossi',
  email: 'marcello@luxwood.com',
  role: UserRole.BRAND_OWNER,
  avatar: 'https://picsum.photos/id/91/200/200',
  associatedBrandId: 'b1',
  tier: 'Bronze',
  company: 'LuxWood Interiors'
};

export const ADMIN_USER: User = {
  id: 'admin1',
  name: 'Admin System',
  email: 'admin@designhub.com',
  role: UserRole.ADMIN,
  avatar: 'https://picsum.photos/id/10/200/200',
  tier: 'Platinum',
  company: 'Mall Management'
};

export const CURRENT_USER = DESIGNER_USER;

export const MOCK_USERS: User[] = [
  { id: 'd1', name: 'Ahmed Al-Farsi', email: 'ahmed@design.com', role: UserRole.DESIGNER, company: 'Modern Spaces', tier: 'Gold' },
  { id: 'd2', name: 'Sarah Johnson', email: 'sarah@interiors.com', role: UserRole.DESIGNER, company: 'Sarah Decor', tier: 'Silver' },
  { id: 'bo1', name: 'Marcello Rossi', email: 'marcello@luxwood.com', role: UserRole.BRAND_OWNER, company: 'LuxWood Interiors', tier: 'Bronze', associatedBrandId: 'b1' },
  { id: 'bo2', name: 'Elena Gilbert', email: 'elena@nordic.com', role: UserRole.BRAND_OWNER, company: 'Nordic Glow', tier: 'Bronze', associatedBrandId: 'b3' },
  { id: 'admin1', name: 'Super Admin', email: 'admin@designhub.com', role: UserRole.ADMIN, company: 'Management', tier: 'Platinum' },
];

export interface PendingApp {
  id: string;
  name: string;
  email: string;
  company: string;
  license: string;
  date: string;
}

export const MOCK_PENDING_APPS: PendingApp[] = [
  { id: 'app1', name: 'Layla Mansour', email: 'layla@studio.ae', company: 'Layla Designs', license: 'DED-99210', date: '2024-05-20' },
  { id: 'app2', name: 'Omar Khalid', email: 'omar@khalid.com', company: 'Khalid Interiors', license: 'DED-88122', date: '2024-05-21' },
];

export const MOCK_DESIGNERS = MOCK_USERS.filter(u => u.role === UserRole.DESIGNER);

export const MOCK_BRANDS: Brand[] = [
  { id: 'b1', name: 'LuxWood Interiors', logo: 'https://picsum.photos/id/20/100/100', category: 'Furniture', description: 'Specializing in premium walnut and oak furnishings.', floor: 'Ground Floor' },
  { id: 'b2', name: 'Silk & Stone', logo: 'https://picsum.photos/id/21/100/100', category: 'Textiles', description: 'High-end rugs and luxury fabrics.', floor: '1st Floor' },
  { id: 'b3', name: 'Nordic Glow', logo: 'https://picsum.photos/id/24/100/100', category: 'Lighting', description: 'Minimalist Scandinavian lighting solutions.', floor: '2nd Floor' },
];

export const MOCK_INVOICES: Invoice[] = [
  { id: 'INV-001', brandId: 'b1', brandName: 'LuxWood Interiors', designerId: 'd1', designerName: 'Ahmed Al-Farsi', date: '2023-11-15', amount: 12500, status: 'Paid', items: ['Walnut Dining Table'], commissionRate: 0.1, commissionAmount: 1250, commissionStatus: 'Available' },
  { id: 'INV-002', brandId: 'b1', brandName: 'LuxWood Interiors', designerId: 'd2', designerName: 'Sarah Johnson', date: '2023-12-05', amount: 8000, status: 'Pending', items: ['Executive Desk'], commissionRate: 0.07, commissionAmount: 560, commissionStatus: 'Pending' },
  { id: 'INV-003', brandId: 'b3', brandName: 'Nordic Glow', designerId: 'd1', designerName: 'Ahmed Al-Farsi', date: '2024-01-10', amount: 3200, status: 'Paid', items: ['Brass Lamp'], commissionRate: 0.1, commissionAmount: 320, commissionStatus: 'PaidOut' },
];

export const MOCK_REWARDS: Reward[] = [
  { id: 'r1', title: 'Free Delivery', description: 'Annual shipping pass.', pointsCost: 2000, image: 'https://picsum.photos/id/30/400/300' },
  { id: 'r2', title: 'VIP Lounge', description: 'Access to meeting rooms.', pointsCost: 1500, image: 'https://picsum.photos/id/42/400/300' },
];
