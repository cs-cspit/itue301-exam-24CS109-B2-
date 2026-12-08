import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate(), { pathname } = useLocation();
  return <header><Link className="brand" to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'}><span className="brand-icon">↗</span>SwiftParcel<span className="brand-dot">.</span></Link><nav aria-label="Main navigation">{token && <>{role !== 'agent' && <Link className={pathname === '/book' ? 'active' : ''} to="/book">Book a parcel</Link>}<Link className={pathname === '/my-parcels' ? 'active' : ''} to="/my-parcels">{role === 'agent' ? 'All orders' : 'My parcels'}</Link>{role === 'agent' && <Link className={pathname === '/agent' ? 'active' : ''} to="/agent">Agent panel</Link>}<span className="user-name">{customer.name}</span><button className="text-button" onClick={() => { logout(); navigate('/'); }}>Log out</button></>}</nav></header>;
}
