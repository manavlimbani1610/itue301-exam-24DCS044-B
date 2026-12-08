import React from 'react';

const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8', borderColor: '#93c5fd' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c', borderColor: '#fdba74' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#7e22ce', borderColor: '#d8b4fe' },
  delivered: { backgroundColor: '#dcfce7', color: '#15803d', borderColor: '#86efac' },
  cancelled: { backgroundColor: '#f3f4f6', color: '#4b5563', borderColor: '#d1d5db' },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const pillStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <div className="parcel-card">
      <div className="parcel-card-top">
        <span className="tracking-id">{trackingId}</span>
        <div className="badges-row">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={pillStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div>
          <span className="detail-label">Destination City</span>
          <strong>{destinationCity}</strong>
        </div>
        <div>
          <span className="detail-label">Weight</span>
          <strong>{weightKg} kg</strong>
        </div>
        <div>
          <span className="detail-label">Service Type</span>
          <strong style={{ textTransform: 'capitalize' }}>{serviceType}</strong>
        </div>
        <div>
          <span className="detail-label">Charge</span>
          <strong>₹{charge}</strong>
        </div>
      </div>

      {status === 'booked' && typeof onCancel === 'function' && (
        <button
          type="button"
          className="btn-cancel"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}
