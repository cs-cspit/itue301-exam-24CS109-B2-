import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]), [originHubId, setOrigin] = useState(''), [destinationCity, setCity] = useState(''), [weightKg, setWeight] = useState('1'), [serviceType, setService] = useState('standard');
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState(false), [error, setError] = useState(''), [tracking, setTracking] = useState('');
  const { token, logout } = useAuth(), navigate = useNavigate();
  const estimate = Math.round((50 + 20 * Number(weightKg || 0)) * (serviceType === 'express' ? 1.5 : 1));
  useEffect(() => { api('/hubs').then(data => setHubs(data.hubs)).catch(err => setError(err.message)).finally(() => setLoading(false)); }, []);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setTracking('');
    try { const data = await api('/parcels', { token, method: 'POST', body: JSON.stringify({ originHubId, destinationCity, weightKg: Number(weightKg), serviceType }) }); setTracking(data.parcel.trackingId); }
    catch (err) { if (err.status === 401) { logout(); navigate('/'); } else setError(err.message); }
    finally { setBusy(false); }
  }
  return <main><p className="eyebrow">MAKE YOUR NEXT MOVE</p><h1>Book a parcel</h1><p className="muted">A few details. A new journey.</p><div className="booking-layout"><form className="form-panel" onSubmit={submit}><label>Origin hub<select required value={originHubId} onChange={e => setOrigin(e.target.value)}><option value="">{loading ? 'Loading hubs…' : 'Choose your nearest hub'}</option>{hubs.map(hub => <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>{hub.name} · {hub.city}{!hub.isOperational && ' (Closed)'}</option>)}</select></label><label>Destination city<input required value={destinationCity} onChange={e => setCity(e.target.value)} placeholder="Where is it going?" /></label><div className="form-row"><label>Weight (kg)<input required type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={e => setWeight(e.target.value)} /></label><label>Service type<select value={serviceType} onChange={e => setService(e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label></div>{error && <p className="error" role="alert">{error}</p>}{tracking && <div className="success" role="status">Parcel booked!<br/><strong className="tracking">{tracking}</strong><br/><Link to="/my-parcels">View your parcels →</Link></div>}<button className="primary" disabled={loading || busy}>{busy ? 'Booking…' : 'Confirm booking →'}</button></form><aside className="estimate"><p className="eyebrow">NO SURPRISES</p><h2>Estimated charge: ₹{estimate}</h2><p>₹50 base + ₹20 per kg</p><p>Express service adds a 1.5× multiplier.</p><hr/><p>Up to 30 kg per parcel.<br/>Final charge is verified by the server.</p></aside></div></main>;
}
