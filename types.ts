export enum TransactionType {
  SALE = 'SALE',
  PURCHASE = 'PURCHASE',
  EXPENSE = 'EXPENSE',
  ADJUSTMENT = 'ADJUSTMENT'
}

export enum ProductCategory {
  SMARTPHONE = 'Smartphone',
  LAPTOP = 'Laptop',
  ACCESSORY = 'Accessory',
  HOME_APPLIANCE = 'Home Appliance',
  COMPONENT = 'Component'
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  price: number;
  cost: number;
  stock: number;
  minStockLevel: number;
  supplier: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  totalSpent: number;
  segment: 'VIP' | 'Regular' | 'New';
}

export interface GLEntry {
  id: string;
  date: string; // ISO String
  description: string;
  account: string; // e.g., "1000-Cash", "4000-Revenue"
  debit: number;
  credit: number;
  referenceId: string;
}

export interface SalesOrder {
  id: string;
  customerId: string;
  items: { productId: string; quantity: number; price: number }[];
  totalAmount: number;
  date: string;
  status: 'Completed' | 'Pending' | 'Cancelled';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface AIAnalysisResult {
  summary: string;
  recommendations: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
}