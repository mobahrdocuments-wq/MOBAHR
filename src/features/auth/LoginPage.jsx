
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signIn } from './authService';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setLoading(true);

    try {
      await signIn(email.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setError(error.message || 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand-content">
          <Link to="/" className="login-brand">
            <span className="login-brand-mark">M</span>
            <span>
              <strong>MOBA HR</strong>
              <small>PEOPLE & OPERATIONS</small>
            </span>
          </Link>

          <div className="login-brand-message">
            <span className="login-eyebrow">
              MOBA KOREAN RESTO CAFE
            </span>

            <h1>
              Taking care
              <br />
              of the people
              <br />
              <span>behind MOBA.</span>
            </h1>

            <p>
              One organised space for employee information,
              payroll, leave and documents.
            </p>
          </div>

          <div className="login-brand-art">
            <div className="login-art-circle" />
            <div className="login-art-card">
              <span className="login-art-label">MOBA HR</span>
              <div className="login-art-people">
                <span className="login-art-person person-a" />
                <span className="login-art-person person-b" />
                <span className="login-art-person person-c" />
              </div>
              <strong>People make MOBA.</strong>
              <small>Everything in one place.</small>
            </div>
            <span className="login-art-spark spark-one">✳</span>
            <span className="login-art-spark spark-two">✳</span>
          </div>
        </div>

        <div className="login-brand-footer">
          <span>MADE FOR MOBA, WITH CARE.</span>
          <span>© {new Date().getFullYear()} MOBA HR</span>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-container">
          <Link to="/" className="login-mobile-brand">
            <span className="login-brand-mark">M</span>
            <strong>MOBA HR</strong>
          </Link>

          <div className="login-heading">
            <span className="login-form-eyebrow">WELCOME BACK</span>
            <h2>Owner Login</h2>
            <p>
              Sign in to access your MOBA HR workspace.
            </p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="username"
                disabled={loading}
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>
              <div className="login-password-wrap">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  autoComplete="current-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  disabled={loading}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error" role="alert">
                <span>!</span>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in to MOBA HR'}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="login-security-note">
            <span className="login-security-icon">✓</span>
            <span>
              Secure access for authorised MOBA team members.
            </span>
          </div>

          <div className="login-form-footer">
            <Link to="/">← Back to Home</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
