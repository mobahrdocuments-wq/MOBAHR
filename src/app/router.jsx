
import { createHashRouter, Outlet } from 'react-router-dom';

import LoginPage from '../features/auth/LoginPage';
import ProtectedRoute from '../features/auth/ProtectedRoute';
import AppLayout from '../components/layout/AppLayout';

import EmployeesPage from '../features/employees/EmployeesPage';
import PayrollPage from '../features/payroll/PayrollPage';

function HomePage() {
  return <h1>MOBA HR - Home</h1>;
}

function PlaceholderPage({ title }) {
  return <h1>{title}</h1>;
}

function RootLayout() {
  return <Outlet />;
}

export const router = createHashRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                path: 'dashboard',
                element: <PlaceholderPage title="Dashboard" />,
              },
              {
                path: 'employees',
                element: <EmployeesPage />,
              },
              {
                path: 'payroll',
                element: <PayrollPage />,
              },
              {
                path: 'leaves',
                element: <PlaceholderPage title="Leaves & Roster" />,
              },
              {
                path: 'documents',
                element: <PlaceholderPage title="Documents" />,
              },
            ],
          },
        ],
      },
    ],
  },
]);
