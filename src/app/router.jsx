
import { createHashRouter, Outlet } from 'react-router-dom';

import HomePage from '../features/home/HomePage';
import LoginPage from '../features/auth/LoginPage';
import ProtectedRoute from '../features/auth/ProtectedRoute';
import AppLayout from '../components/layout/AppLayout';

import DashboardPage from '../features/dashboard/DashboardPage';
import EmployeesPage from '../features/employees/EmployeesPage';
import PayrollPage from '../features/payroll/PayrollPage';
import LeavesPage from '../features/leaves/LeavesPage';
import DocumentsPage from '../features/documents/DocumentsPage';

import PrivacyPolicyPage from '../features/privacy/PrivacyPolicyPage';

function RootLayout() {
  return <Outlet />;
}

export const router = createHashRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'privacy-policy', element: <PrivacyPolicyPage /> },

      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: 'dashboard', element: <DashboardPage /> },
              { path: 'employees', element: <EmployeesPage /> },
              { path: 'payroll', element: <PayrollPage /> },
              { path: 'leaves', element: <LeavesPage /> },
              { path: 'documents', element: <DocumentsPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
