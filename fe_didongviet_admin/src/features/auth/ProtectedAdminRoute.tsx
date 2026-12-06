import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AccessDenied } from '@/components/layout/AccessDenied';
import { AdminLoading } from '@/components/layout/AdminLoading';
import { useAdminAuthStore } from './auth.store';

interface ProtectedAdminRouteProps {
  isAdminOnly?: boolean;
}

export function ProtectedAdminRoute({
  isAdminOnly = false,
}: ProtectedAdminRouteProps) {
  const location = useLocation();
  const user = useAdminAuthStore((state) => state.user);
  const isInitialized = useAdminAuthStore((state) => state.isInitialized);

  if (!isInitialized) {
    return <AdminLoading />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const isAllowedRole = user.role === 'admin' || user.role === 'staff';
  if (!isAllowedRole) {
    return (
      <AccessDenied
        title="Không có quyền truy cập Admin"
        description="Tài khoản khách hàng không được phép truy cập hệ thống quản trị Di Động Việt."
      />
    );
  }

  if (isAdminOnly && user.role !== 'admin') {
    return (
      <AccessDenied
        title="Giới hạn quyền Quản trị viên"
        description="Chức năng này chỉ dành cho Quản trị viên (Admin). Tài khoản Nhân viên (Staff) không có quyền truy cập."
      />
    );
  }

  return <Outlet />;
}
