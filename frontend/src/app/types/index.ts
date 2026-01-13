// src/app/types/index.ts
// Types para Pappiro V1.0 - ROLES SEPARADOS

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher'; // SOLO para app móvil
  educationLevel: 'primaria' | 'secundaria' | 'preparatoria' | 'universidad';
  phone?: string;
  createdAt: string;
  status: 'active' | 'suspended';
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: 'admin'; // SOLO para dashboard web
  createdAt: string;
  status: 'active' | 'suspended';
}

export interface Operator {
  id: string;
  name: string;
  email: string;
  role: 'operator'; // SOLO para validación QR en tienda
  status: 'active' | 'suspended';
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: 'cuadernos' | 'lapices' | 'calculadoras' | 'mochilas' | 'libros' | 'material-arte';
  price: number;
  stock: number;
  description: string;
  imageUrl: string;
  educationLevels: Array<'primaria' | 'secundaria' | 'preparatoria' | 'universidad'>;
  status: 'active' | 'inactive';
}

export interface CartItem {
  productId: string;
  quantity: number;
  product: Product;
}

export interface Order {
  id: string;
  userId: string;
  user: User; // Usuario de app móvil (student/teacher)
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'ready' | 'picked-up' | 'cancelled';
  qrCode: string;
  createdAt: string;
  paymentMethod: 'card' | 'cash' | 'transfer';
  paymentStatus: 'pending' | 'completed' | 'failed';
  pickupCode?: string;
}

// Tipos para login según plataforma
export type AppUserRole = 'student' | 'teacher'; // Solo app móvil
export type DashboardUserRole = 'admin' | 'operator'; // Solo dashboard
export type LoginRole = 'admin' | 'operator' | 'student' | 'teacher';

export interface DashboardMetrics {
  totalSales: number;
  totalOrders: number;
  activeUsers: number; // Usuarios de app móvil
  pendingOrders: number;
  lowStockProducts: number;
  usersByRole: {
    students: number;
    teachers: number;
    operators: number; // Operadores para tienda
  };
  salesByCategory: Array<{ category: string; total: number }>;
  recentOrders: Order[];
  criticalInventory: Product[];
  educationDistribution: Array<{ level: string; count: number }>;
}