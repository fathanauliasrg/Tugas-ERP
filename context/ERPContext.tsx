import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, GLEntry, SalesOrder, Customer, ProductCategory, TransactionType } from '../types';

interface ERPContextType {
  products: Product[];
  glEntries: GLEntry[];
  orders: SalesOrder[];
  customers: Customer[];
  addProduct: (p: Product) => void;
  createOrder: (items: { productId: string; quantity: number }[], customerId: string) => void;
  runendOfDay: () => void; // Simulates batch processing
}

const ERPContext = createContext<ERPContextType | undefined>(undefined);

// Mock Data Generators
const generateMockProducts = (): Product[] => [
  { id: '1', sku: 'IPH-15-PRO', name: 'iPhone 15 Pro Max', category: ProductCategory.SMARTPHONE, price: 1199, cost: 900, stock: 45, minStockLevel: 10, supplier: 'Apple Dist.' },
  { id: '2', sku: 'MBP-M3-14', name: 'MacBook Pro M3 14"', category: ProductCategory.LAPTOP, price: 1999, cost: 1600, stock: 12, minStockLevel: 5, supplier: 'Apple Dist.' },
  { id: '3', sku: 'SONY-WH1000', name: 'Sony WH-1000XM5', category: ProductCategory.ACCESSORY, price: 349, cost: 200, stock: 80, minStockLevel: 20, supplier: 'Sony Corp' },
  { id: '4', sku: 'LG-OLED-65', name: 'LG C3 OLED 65"', category: ProductCategory.HOME_APPLIANCE, price: 1699, cost: 1100, stock: 8, minStockLevel: 3, supplier: 'LG Electronics' },
  { id: '5', sku: 'NVD-RTX4090', name: 'NVIDIA RTX 4090', category: ProductCategory.COMPONENT, price: 1599, cost: 1200, stock: 5, minStockLevel: 2, supplier: 'NVIDIA' },
];

const generateMockGL = (): GLEntry[] => [
  { id: '1', date: new Date().toISOString(), description: 'Opening Balance Equity', account: '3000-Equity', debit: 0, credit: 500000, referenceId: 'INIT' },
  { id: '2', date: new Date().toISOString(), description: 'Cash Deposit', account: '1000-Cash', debit: 500000, credit: 0, referenceId: 'INIT' },
];

export const ERPProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(generateMockProducts());
  const [glEntries, setGlEntries] = useState<GLEntry[]>(generateMockGL());
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([
    { id: 'c1', name: 'John Doe', email: 'john@example.com', totalSpent: 0, segment: 'New' }
  ]);

  const addProduct = (p: Product) => setProducts([...products, p]);

  const createOrder = (items: { productId: string; quantity: number }[], customerId: string) => {
    // 1. Calculate Totals
    let total = 0;
    const newItems = items.map(item => {
      const product = products.find(p => p.id === item.productId);
      if (!product) throw new Error("Product not found");
      total += product.price * item.quantity;
      return { ...item, price: product.price };
    });

    // 2. Create Order
    const newOrder: SalesOrder = {
      id: `ORD-${Date.now()}`,
      customerId,
      items: newItems,
      totalAmount: total,
      date: new Date().toISOString(),
      status: 'Completed'
    };

    setOrders(prev => [...prev, newOrder]);

    // 3. Update Inventory & Generate GL Entries (Automated Accounting)
    const newGlEntries: GLEntry[] = [];
    const updatedProducts = [...products];

    items.forEach(item => {
      const pIndex = updatedProducts.findIndex(p => p.id === item.productId);
      if (pIndex > -1) {
        const prod = updatedProducts[pIndex];
        prod.stock -= item.quantity;
        
        // COGS Entry
        const costAmount = prod.cost * item.quantity;
        newGlEntries.push({
          id: `GL-${Date.now()}-COGS`,
          date: new Date().toISOString(),
          description: `COGS for ${prod.name}`,
          account: '5000-Cost of Goods Sold',
          debit: costAmount,
          credit: 0,
          referenceId: newOrder.id
        });
        newGlEntries.push({
          id: `GL-${Date.now()}-INV`,
          date: new Date().toISOString(),
          description: `Inventory reduction ${prod.name}`,
          account: '1200-Inventory',
          debit: 0,
          credit: costAmount,
          referenceId: newOrder.id
        });
      }
    });

    // Revenue Entry
    newGlEntries.push({
      id: `GL-${Date.now()}-REV`,
      date: new Date().toISOString(),
      description: `Sales Revenue Order ${newOrder.id}`,
      account: '4000-Sales Revenue',
      debit: 0,
      credit: total,
      referenceId: newOrder.id
    });
     newGlEntries.push({
      id: `GL-${Date.now()}-CASH`,
      date: new Date().toISOString(),
      description: `Cash received Order ${newOrder.id}`,
      account: '1000-Cash',
      debit: total,
      credit: 0,
      referenceId: newOrder.id
    });

    setProducts(updatedProducts);
    setGlEntries(prev => [...prev, ...newGlEntries]);
  };

  const runendOfDay = () => {
    // Simulation placeholder
    console.log("Running End of Day Processing...");
  };

  return (
    <ERPContext.Provider value={{ products, glEntries, orders, customers, addProduct, createOrder, runendOfDay }}>
      {children}
    </ERPContext.Provider>
  );
};

export const useERP = () => {
  const context = useContext(ERPContext);
  if (!context) throw new Error("useERP must be used within ERPProvider");
  return context;
};
