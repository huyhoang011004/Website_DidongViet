import { createBrowserRouter } from 'react-router-dom';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { PlaceholderPage } from '@/components/layout/PlaceholderPage';
import { AccountsPage } from '@/features/accounts';
import { LoginPage } from '@/features/auth/LoginPage';
import { ProtectedAdminRoute } from '@/features/auth/ProtectedAdminRoute';
import { BlogsPage } from '@/features/blogs';
import { BranchesPage } from '@/features/branches';
import { CategoriesPage } from '@/features/categories';
import { ContactsPage } from '@/features/contacts';
import { StudentVerificationsPage } from '@/features/student-verifications';
import { VouchersPage } from '@/features/vouchers';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedAdminRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            path: '/',
            element: (
              <PlaceholderPage
                title="Tổng quan Hệ thống"
                description="Dashboard thống kê tổng quan sẽ được hoàn thiện ở Plan 6."
              />
            ),
          },
          {
            path: '/orders',
            element: <PlaceholderPage title="Quản lý Đơn hàng" />,
          },
          {
            path: '/inventory',
            element: <PlaceholderPage title="Quản lý Tồn kho" />,
          },
          {
            path: '/student-verifications',
            element: <StudentVerificationsPage />,
          },
          {
            path: '/blogs',
            element: <BlogsPage />,
          },
          {
            path: '/contacts',
            element: <ContactsPage />,
          },
          {
            element: <ProtectedAdminRoute isAdminOnly />,
            children: [
              {
                path: '/analytics',
                element: <PlaceholderPage title="Doanh thu & Phân tích" />,
              },
              {
                path: '/products',
                element: <PlaceholderPage title="Quản lý Sản phẩm" />,
              },
              {
                path: '/vouchers',
                element: <VouchersPage />,
              },
              {
                path: '/flashsales',
                element: <PlaceholderPage title="Quản lý Flash Sale" />,
              },
              {
                path: '/banners',
                element: <PlaceholderPage title="Quản lý Banner" />,
              },
              {
                path: '/categories',
                element: <CategoriesPage />,
              },
              {
                path: '/branches',
                element: <BranchesPage />,
              },
              {
                path: '/accounts',
                element: <AccountsPage />,
              },
            ],
          },
        ],
      },
    ],
  },
]);
