
import { createHashRouter } from 'react-router-dom';

function PlaceholderPage({ title }) {
  return <h1>{title}</h1>;
}

export const router = createHashRouter([
  {
    path: '/',
    element: <PlaceholderPage title="MOBA HR - Home" />,
  },
  {
    path: '/login',
    element: <PlaceholderPage title="Login" />,
  },
  {
    path: '/dashboard',
    element: <PlaceholderPage title="Dashboard" />,
  },
  {
    path: '/employees',
    element: <PlaceholderPage title="Employees" />,
  },
  {
    path: '/payroll',
    element: <PlaceholderPage title="Payroll" />,
  },
  {
    path: '/leaves',
    element: <PlaceholderPage title="Leaves & Roster" />,
  },
  {
    path: '/documents',
    element: <PlaceholderPage title="Documents" />,
  },
]);
