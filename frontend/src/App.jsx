import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
const AgentPanel = lazy(() => import('./pages/AgentPanel'));
export default function App() {
  return <><NavBar /><Suspense fallback={<main role="status">Loading agent tools…</main>}><Routes><Route path="/" element={<LoginPage />} /><Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} /><Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} /><Route path="/agent" element={<ProtectedRoute role="agent"><AgentPanel /></ProtectedRoute>} /><Route path="*" element={<main><h1>Page not found</h1></main>} /></Routes></Suspense><footer>SWIFTPARCEL <span>Thoughtful delivery. Every step of the way.</span><span>ITUE301 · Set A</span></footer></>;
}
