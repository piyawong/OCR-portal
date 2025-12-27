'use client';

import { createContext, useContext, ReactNode } from 'react';

interface AdminContextType {
  isAdmin: boolean;
}

const AdminContext = createContext<AdminContextType>({ isAdmin: false });

export function AdminProvider({ children }: { children: ReactNode }) {
  const isAdmin = process.env.NEXT_PUBLIC_ADMIN_MODE === 'true';

  return (
    <AdminContext.Provider value={{ isAdmin }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}
