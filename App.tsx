import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ERPProvider } from './context/ERPContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Accounting from './pages/Accounting';
import POS from './pages/POS';

const App: React.FC = () => {
  return (
    <ERPProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/accounting" element={<Accounting />} />
            <Route path="/pos" element={<POS />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    </ERPProvider>
  );
};

export default App;
