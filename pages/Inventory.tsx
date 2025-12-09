import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { predictInventoryDemand } from '../services/geminiService';
import { Product } from '../types';
import { Search, BrainCircuit, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';

const Inventory: React.FC = () => {
  const { products, orders } = useERP();
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<Record<string, any>>({});

  const handlePredict = async (product: Product) => {
    setAnalyzingId(product.id);
    const result = await predictInventoryDemand(product, orders);
    if (result) {
        setPredictions(prev => ({ ...prev, [product.id]: result }));
    }
    setAnalyzingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
            <h1 className="text-2xl font-bold text-white">Supply Chain & Inventory</h1>
            <p className="text-slate-400 mt-1">Real-time stock tracking with predictive modeling</p>
        </div>
        <button className="bg-gold-600 hover:bg-gold-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            + Add Product
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input 
                    type="text" 
                    placeholder="Search by SKU, Name or Category..." 
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-gold-500"
                />
            </div>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-950 text-slate-400 uppercase text-xs font-semibold tracking-wider">
            <tr>
              <th className="px-6 py-4">Product Info</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4 text-right">Cost / Price</th>
              <th className="px-6 py-4 text-center">Stock Level</th>
              <th className="px-6 py-4 text-center">AI Forecast</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {products.map((product) => (
              <React.Fragment key={product.id}>
              <tr className="hover:bg-slate-800/50 transition-colors">
                <td className="px-6 py-4">
                    <div className="font-medium text-white">{product.name}</div>
                    <div className="text-xs text-slate-500">SKU: {product.sku}</div>
                </td>
                <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-full bg-slate-800 text-slate-300 text-xs border border-slate-700">
                        {product.category}
                    </span>
                </td>
                <td className="px-6 py-4 text-right">
                    <div className="text-white">${product.price}</div>
                    <div className="text-xs text-slate-500">Cost: ${product.cost}</div>
                </td>
                <td className="px-6 py-4 text-center">
                   <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${product.stock <= product.minStockLevel ? 'bg-red-900/20 border-red-900 text-red-400' : 'bg-emerald-900/20 border-emerald-900 text-emerald-400'}`}>
                      {product.stock <= product.minStockLevel && <AlertTriangle size={12} />}
                      {product.stock} Units
                   </div>
                </td>
                <td className="px-6 py-4 text-center">
                    <button 
                        onClick={() => handlePredict(product)}
                        disabled={analyzingId === product.id}
                        className="text-gold-500 hover:text-gold-400 flex items-center justify-center gap-1 mx-auto disabled:opacity-50"
                    >
                        {analyzingId === product.id ? <Loader2 size={16} className="animate-spin" /> : <BrainCircuit size={16} />}
                        <span className="text-xs font-medium">Analyze</span>
                    </button>
                </td>
              </tr>
              {/* AI Prediction Result Row */}
              {predictions[product.id] && (
                  <tr className="bg-slate-900/80 animate-in slide-in-from-top-2 fade-in">
                      <td colSpan={5} className="px-6 py-4">
                          <div className="bg-gradient-to-r from-slate-900 to-slate-800 border border-gold-500/30 rounded-lg p-4 flex items-start gap-4">
                              <div className="p-2 bg-gold-500/10 rounded-lg">
                                  <BrainCircuit className="text-gold-500" size={24} />
                              </div>
                              <div className="flex-1 space-y-2">
                                  <div className="flex justify-between items-start">
                                      <h4 className="text-sm font-bold text-gold-400">Demand Forecast</h4>
                                      <span className="text-xs text-slate-500">Confidence: 87%</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-4 text-sm">
                                      <div>
                                          <span className="text-slate-400">Predicted Sales (Next Month):</span>
                                          <span className="ml-2 text-white font-mono">{predictions[product.id].predictedDemand} units</span>
                                      </div>
                                      <div>
                                          <span className="text-slate-400">Recommended Restock:</span>
                                          <span className="ml-2 text-white font-mono font-bold">{predictions[product.id].restockRecommendation} units</span>
                                      </div>
                                  </div>
                                  <p className="text-xs text-slate-400 italic border-l-2 border-slate-700 pl-3">
                                      "{predictions[product.id].reasoning}"
                                  </p>
                              </div>
                          </div>
                      </td>
                  </tr>
              )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Inventory;
