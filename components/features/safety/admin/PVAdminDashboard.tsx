import React from 'react';
import { FaersScanPanel } from '../discovery/FaersScanPanel';
import { useState } from 'react';

interface PVAdminDashboardProps {
  isPVAdmin: boolean;
  monitoredProducts: string[];
}

const PVAdminDashboard: React.FC<PVAdminDashboardProps> = ({ isPVAdmin, monitoredProducts }) => {
  const [selectedProduct, setSelectedProduct] = useState<string>('');

  if (!isPVAdmin) {
    return <div>Access Denied: You do not have permission to view this page.</div>;
  }

  return (
    <div className="pv-admin-dashboard">
      <h1>Pharmacovigilance Admin Dashboard</h1>

      <section className="drug-signal-search">
        <h2>Drug Signal Search</h2>
        <input
          type="text"
          placeholder="Search for a drug..."
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
        />
        <button onClick={() => console.log(`Searching for ${selectedProduct}`)}>
          Search
        </button>
      </section>

      <section className="faers-scan">
        <h2>FAERS Scan</h2>
        <FaersScanPanel products={monitoredProducts} />
      </section>
    </div>
  );
};

export default PVAdminDashboard;