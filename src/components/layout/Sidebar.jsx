
import { NavLink } from 'react-router-dom';

const navigationItems = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Employees', path: '/employees' },
  { label: 'Payroll', path: '/payroll' },
  { label: 'Leaves & Roster', path: '/leaves' },
  { label: 'Documents', path: '/documents' },
];

export default function Sidebar() {
  return (
    <aside className="app-sidebar">
      <div className="sidebar-heading">MAIN MENU</div>

      <nav>
        {navigationItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
