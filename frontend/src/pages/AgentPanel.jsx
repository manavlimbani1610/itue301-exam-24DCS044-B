import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AgentPanel() {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Agent Panel</h1>
        <p className="subtitle">
          Delivery agent workspace for updating parcel transit statuses and managing hub operational availability.
        </p>
        <div className="empty-state">
          Parcel status update queue placeholder — select an assigned parcel via PATCH /api/v1/parcels/:id/status to advance its status (booked → in-transit → out-for-delivery → delivered).
        </div>
      </div>
    </div>
  );
}
