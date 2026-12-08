import React, { createContext, useContext, useState } from 'react';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('swiftparcel-auth')) || {}; } catch { return {}; }
  });
  function login({ customer, token }) {
    const next = { customer, token, role: customer.role };
    sessionStorage.setItem('swiftparcel-auth', JSON.stringify(next)); setAuth(next);
  }
  function logout() { sessionStorage.removeItem('swiftparcel-auth'); setAuth({}); }
  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
