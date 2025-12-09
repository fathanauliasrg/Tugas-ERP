import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { Product } from '../types';
import { ShoppingCart, Plus, Minus, Trash2, CreditCard } from 'lucide-react';

const POS: React.FC = () => {
  const { products, createOrder, customers } = useERP();
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState(customers[0]?.id || 'guest');

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        return prev.map(i => i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateQty = (pid: string, delta: number) => {
    setCart(prev => prev.map(i => {
        if (i.product.id === pid) {
            return { ...i, qty: Math.max(1, i.qty + delta) };
        }
        return i;
    }));
  };

  const removeFromCart = (pid: string) => {
    setCart(prev => prev.filter(i => i.product.id !== pid));
  };

  const total = cart.reduce((sum, item) => sum + (item.product.price * item.qty), 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const orderItems = cart.map(i => ({ productId: i.product.id, quantity: i.qty }));
    createOrder(orderItems, selectedCustomer);
    setCart([]);
    alert("Transaction Successful. Invoice Generated & GL Updated.");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
      {/* Product Grid */}
      <div className="lg:col-span-2 overflow-y-auto pr-2">
        <h2 className="text-xl font-bold text-white mb-4">Product Catalog</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map(product => (
            <div key={product.id} 
                 onClick={() => addToCart(product)}
                 className="bg-slate-900 border border-slate-800 rounded-xl p-4 cursor-pointer hover:border-gold-500/50 hover:bg-slate-800 transition-all group">
              <div className="aspect-square bg-slate-950 rounded-lg mb-3 flex items-center justify-center text-slate-700">
                {/* Placeholder for Product Image */}
                <div className="text-center">
                    <span className="text-2xl font-bold text-slate-600 block">{product.sku.split('-')[0]}</span>
                </div>
              </div>
              <h3 className="text-sm font-medium text-white truncate">{product.name}</h3>
              <div className="flex justify-between items-center mt-2">
                <span className="text-gold-500 font-bold">${product.price}</span>
                <span className="text-xs text-slate-500">{product.stock} in stock</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-2xl">
        <div className="p-4 border-b border-slate-800">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ShoppingCart size={20} className="text-gold-500" /> Current Order
            </h2>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600">
                    <p>Cart is empty</p>
                </div>
            ) : (
                cart.map(item => (
                    <div key={item.product.id} className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800">
                        <div className="flex-1">
                            <h4 className="text-sm text-white font-medium">{item.product.name}</h4>
                            <p className="text-xs text-gold-500">${item.product.price} x {item.qty}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => updateQty(item.product.id, -1)} className="p-1 hover:bg-slate-800 rounded text-slate-400"><Minus size={14}/></button>
                            <span className="text-sm font-mono w-4 text-center">{item.qty}</span>
                            <button onClick={() => updateQty(item.product.id, 1)} className="p-1 hover:bg-slate-800 rounded text-slate-400"><Plus size={14}/></button>
                            <button onClick={() => removeFromCart(item.product.id)} className="p-1 hover:bg-red-900/30 text-red-500 rounded ml-2"><Trash2 size={14}/></button>
                        </div>
                    </div>
                ))
            )}
        </div>

        <div className="p-6 bg-slate-950 border-t border-slate-800 rounded-b-xl">
            <div className="flex justify-between items-center mb-4">
                <span className="text-slate-400">Subtotal</span>
                <span className="text-white font-mono">${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center mb-6">
                <span className="text-slate-400">Tax (8%)</span>
                <span className="text-white font-mono">${(total * 0.08).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center mb-6 text-xl font-bold">
                <span className="text-white">Total</span>
                <span className="text-gold-500 font-mono">${(total * 1.08).toFixed(2)}</span>
            </div>

            <button 
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className="w-full bg-gold-600 hover:bg-gold-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg shadow-lg shadow-gold-900/20 transition-all flex justify-center items-center gap-2"
            >
                <CreditCard size={20} /> Process Payment
            </button>
        </div>
      </div>
    </div>
  );
};

export default POS;
