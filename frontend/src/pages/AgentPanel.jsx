import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

export default function AgentPanel() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [id, setId] = useState('');
  const [status, setStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const { token, logout } = useAuth(), navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadParcels() {
      setLoading(true);
      try {
        const data = await api('/parcels', { token });
        if (active) setParcels(data.parcels);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) { logout(); navigate('/'); }
        else setMessage(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadParcels();
    return () => { active = false; };
  }, [token]);

  async function update(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      const data = await api(`/parcels/${id}/status`, { token, method: 'PATCH', body: JSON.stringify({ status }) });
      setParcels(curr => curr.map(p => (p._id === data.parcel._id ? { ...p, status: data.parcel.status } : p)));
      if (NEXT_STATUS[data.parcel.status]) setStatus(NEXT_STATUS[data.parcel.status]);
      setMessage(`${data.parcel.trackingId}: ${data.parcel.status}`);
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); }
      else setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <p className="eyebrow">DELIVERY OPERATIONS</p>
      <h1>Agent panel</h1>
      <p className="muted">Move every delivery one step closer.</p>
      <form className="form-panel agent-form" onSubmit={update}>
        <h2>Update parcel status</h2>
        <label>Parcel database ID<input required value={id} onChange={e => {
          const val = e.target.value;
          setId(val);
          const match = parcels.find(p => p._id === val.trim());
          if (match && NEXT_STATUS[match.status]) setStatus(NEXT_STATUS[match.status]);
        }} placeholder="24-character MongoDB ID" /></label>
        <label>Next status<select value={status} onChange={e => setStatus(e.target.value)}><option>in-transit</option><option>out-for-delivery</option><option>delivered</option></select></label>
        <p className="muted">Only the next forward step is allowed.</p>
        <button className="primary" disabled={busy}>{busy ? 'Updating…' : 'Update status →'}</button>
        <p role="status">{message}</p>
      </form>

      <div className="toolbar" style={{ marginTop: 32 }}>
        <h2>All orders <span className="count">{parcels.length}</span></h2>
      </div>
      {loading && <p role="status">Loading orders…</p>}
      <div className="parcel-grid">
        {parcels.map(p => (
          <article key={p._id} className="parcel-card">
            <div className="card-top">
              <span className="eyebrow">{p.customerId?.name || 'Customer'}</span>
              <span className="status">{p.status}</span>
            </div>
            <h3 className="tracking">{p.trackingId}</h3>
            <p className="muted" style={{ margin: '4px 0 12px' }}>To {p.destinationCity} · {p.weightKg} kg · ₹{p.charge}</p>
            <p className="muted" style={{ fontSize: 11, wordBreak: 'break-all' }}>ID: {p._id}</p>
            {NEXT_STATUS[p.status] && (
              <button
                type="button"
                className="cancel"
                style={{ marginTop: 10 }}
                onClick={() => { setId(p._id); setStatus(NEXT_STATUS[p.status]); }}
              >
                Select → {NEXT_STATUS[p.status]}
              </button>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
