import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute({ children, role: requiredRole }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (requiredRole && requiredRole !== role) return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  return children;
}
