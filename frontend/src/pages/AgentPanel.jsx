import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
export default function AgentPanel() {
  const [id, setId] = useState(''), [status, setStatus] = useState('in-transit'), [message, setMessage] = useState(''), [busy, setBusy] = useState(false);
  const { token, logout } = useAuth(), navigate = useNavigate();
  async function update(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    try { const data = await api(`/parcels/${id}/status`, { token, method: 'PATCH', body: JSON.stringify({ status }) }); setMessage(`${data.parcel.trackingId}: ${data.parcel.status}`); }
    catch (err) { if (err.status === 401) { logout(); navigate('/'); } else setMessage(err.message); } finally { setBusy(false); }
  }
  return <main><p className="eyebrow">DELIVERY OPERATIONS</p><h1>Agent panel</h1><p className="muted">Move every delivery one step closer.</p><form className="form-panel agent-form" onSubmit={update}><h2>Update parcel status</h2><label>Parcel database ID<input required value={id} onChange={e => setId(e.target.value)} placeholder="24-character MongoDB ID" /></label><label>Next status<select value={status} onChange={e => setStatus(e.target.value)}><option>in-transit</option><option>out-for-delivery</option><option>delivered</option></select></label><p className="muted">Only the next forward step is allowed.</p><button className="primary" disabled={busy}>{busy ? 'Updating…' : 'Update status →'}</button><p role="status">{message}</p></form></main>;
}
