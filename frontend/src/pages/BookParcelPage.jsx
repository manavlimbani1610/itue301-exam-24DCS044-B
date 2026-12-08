import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Derived estimated charge during render (not stored in a separate state variable)
  const numericWeight = parseFloat(weightKg);
  const estimatedCharge =
    !Number.isNaN(numericWeight) && numericWeight > 0
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  useEffect(() => {
    let active = true;
    async function fetchHubs() {
      try {
        const data = await apiRequest('/api/v1/hubs');
        if (!active) return;
        const hubList = data.hubs || [];
        setHubs(hubList);
        const firstOperational = hubList.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        } else if (hubList.length > 0) {
          setOriginHubId(hubList[0]._id);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load origin hubs');
        }
      } finally {
        if (active) setLoadingHubs(false);
      }
    }
    fetchHubs();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const data = await apiRequest('/api/v1/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        },
      });
      setBookedParcel(data.parcel);
      setDestinationCity('');
      setWeightKg('1');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to book parcel');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '560px', margin: '0 auto' }}>
        <h1>Book a Parcel</h1>
        <p className="subtitle">
          Select an operational origin hub and enter parcel details to calculate charges and book.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {bookedParcel && (
          <div className="alert alert-success">
            Parcel booked successfully! Tracking ID:{' '}
            <strong>{bookedParcel.trackingId}</strong> (Charge: ₹{bookedParcel.charge})
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={loadingHubs}
              required
            >
              {loadingHubs ? (
                <option value="">Loading hubs…</option>
              ) : hubs.length === 0 ? (
                <option value="">No hubs available</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} ({hub.pincode})
                    {!hub.isOperational ? ' [Inactive]' : ''}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Mumbai"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard (₹50 + ₹20/kg)</option>
              <option value="express">Express (1.5× Standard)</option>
            </select>
          </div>

          <div className="estimate-box">
            Estimated charge: ₹{estimatedCharge}
          </div>

          <button type="submit" className="btn-primary" disabled={submitting || loadingHubs}>
            {submitting ? 'Booking parcel…' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
}
