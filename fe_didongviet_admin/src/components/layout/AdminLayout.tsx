import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { BranchScopeProvider } from '@/contexts/BranchScopeContext';
import { useAdminAuthStore } from '@/features/auth/auth.store';
import { AdminHeader } from './AdminHeader';
import { AdminSidebar } from './AdminSidebar';

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const user = useAdminAuthStore((state) => state.user);
  const logout = useAdminAuthStore((state) => state.logout);
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <AdminHeader
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        user={user}
        handleLogout={handleLogout}
      />
      <div className="flex flex-1 min-w-0">
        <AdminSidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          user={user}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
        />
        <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-x-hidden">
          <BranchScopeProvider>
            <Outlet />
          </BranchScopeProvider>
        </main>
      </div>
    </div>
  );
}
