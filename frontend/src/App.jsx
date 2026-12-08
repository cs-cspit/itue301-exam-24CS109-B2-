import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import ForgotPassword from './components/ForgotPassword';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
const AgentPanel = lazy(() => import('./pages/AgentPanel'));
export default function App() {
  return <><NavBar /><Routes><Route path="/" element={<LoginPage />} /><Route path="/forgot-password" element={<ForgotPassword />} /><Route path="/book" element={<ProtectedRoute role="customer"><BookParcelPage /></ProtectedRoute>} /><Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} /><Route path="/agent" element={<ProtectedRoute role="agent"><Suspense fallback={<main role="status">Loading agent tools…</main>}><AgentPanel /></Suspense></ProtectedRoute>} /><Route path="*" element={<main><h1>Page not found</h1></main>} /></Routes><footer>SWIFTPARCEL <span>Thoughtful delivery. Every step of the way.</span><span>ITUE301 · Set A</span></footer></>;
}
