import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]), [loading, setLoading] = useState(true), [error, setError] = useState(''), [filter, setFilter] = useState('All');
  const { token, role, logout } = useAuth(), navigate = useNavigate();
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError('');
      const endpoint = role === 'agent' || role === 'admin' ? '/parcels' : '/parcels/my';
      try { const data = await api(endpoint, { token }); if (active) setParcels(data.parcels); }
      catch (err) { if (!active) return; if (err.status === 401) { logout(); navigate('/'); } else setError('Unable to load your parcels. Please try again.'); }
      finally { if (active) setLoading(false); }
    }
    load(); return () => { active = false; };
  }, [token, role]);
  async function cancel(trackingId) {
    const parcel = parcels.find(item => item.trackingId === trackingId); setError('');
    try { const data = await api(`/parcels/${parcel._id}/cancel`, { token, method: 'PATCH' }); setParcels(current => current.map(item => item._id === parcel._id ? data.parcel : item)); }
    catch (err) { if (err.status === 401) { logout(); navigate('/'); } else setError(err.message); }
  }
  const filtered = parcels.filter(parcel => filter === 'All' || parcel.status === filter);
  return <main><div className="page-heading"><div><p className="eyebrow">EVERY PARCEL HAS A JOURNEY</p><h1>{role === 'agent' ? 'All orders' : 'My parcels'}</h1><p className="muted">{role === 'agent' ? 'All customer shipments, in one place.' : 'All your deliveries, in one place.'}</p></div>{role !== 'agent' && <Link className="primary link-button" to="/book">+ Book a parcel</Link>}</div><section className="summary"><div><span>Total parcels</span><strong>{parcels.length.toString().padStart(2, '0')}</strong></div><div><span>On the move</span><strong>{parcels.filter(p => ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)).length.toString().padStart(2, '0')}</strong></div><div><span>Delivered</span><strong>{parcels.filter(p => p.status === 'delivered').length.toString().padStart(2, '0')}</strong></div><p>From booked<br/>to safely delivered. <span>↗</span></p></section><div className="toolbar"><h2>{role === 'agent' ? 'All shipments' : 'Your shipments'} <span className="count">{filtered.length}</span></h2><label className="filter">Status<select value={filter} onChange={e => setFilter(e.target.value)}>{['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'].map(status => <option key={status}>{status}</option>)}</select></label></div>{loading && <p role="status">Loading your parcels…</p>}{error && <p className="error" role="alert">{error}</p>}{!loading && !error && filtered.length === 0 && <p className="empty">No parcels here yet.{role !== 'agent' && <> <Link to="/book">Book your first delivery →</Link></>}</p>}<div className="parcel-grid">{filtered.map(parcel => <ParcelCard key={parcel._id} {...parcel} onCancel={cancel} />)}</div></main>;
}
