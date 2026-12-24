
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';

export default function Header() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      alert('Unable to log out. Please try again.');
    }
  }

  return (
    <header className="app-header">
      <div className="header-brand">MOBA HR</div>

      <button
        type="button"
        className="logout-button"
        onClick={handleLogout}
      >
        Log out
      </button>
    </header>
  );
}
