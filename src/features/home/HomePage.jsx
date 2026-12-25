
import { Link } from 'react-router-dom';
import './HomePage.css';

const features = [
  {
    number: '01',
    title: 'Employee Management',
    description: 'Keep employee profiles and employment information organised.',
    icon: '01',
    color: 'blue',
  },
  {
    number: '02',
    title: 'Payroll',
    description: 'Manage salary details and track monthly payments.',
    icon: '02',
    color: 'orange',
  },
  {
    number: '03',
    title: 'Leave & Rosters',
    description: 'Keep track of leave records, weekly offs and work schedules.',
    icon: '03',
    color: 'yellow',
  },
  {
    number: '04',
    title: 'Documents',
    description: 'Keep authorised employee documents organised in one place.',
    icon: '04',
    color: 'green',
  },
];

export default function HomePage() {
  return (
    <main className="home-page">
      <div className="home-shell">
        <header className="home-header">
          <Link to="/" className="home-brand">
            <span className="home-brand-icon">M</span>
            <span className="home-brand-text">
              <strong>MOBA HR</strong>
              <small>PEOPLE & OPERATIONS</small>
            </span>
          </Link>

          <nav className="home-navigation">
            <span className="home-nav-caption">
              MOBA KOREAN RESTO CAFE
            </span>
            <Link to="/login" className="home-team-login">
              Team Login <span>↗</span>
            </Link>
          </nav>
        </header>

        <section className="home-hero">
          <div className="home-hero-content">
            <div className="home-eyebrow">
              <span className="home-eyebrow-dot" />
              YOUR TEAM. ONE WORKSPACE.
            </div>

            <h1>
              Great teams
              <br />
              deserve <span>better</span>
              <br />
              organisation.
            </h1>

            <p className="home-description">
              A simpler way to manage the people behind MOBA.
              Keep employee records, payroll, leave and documents
              organised in one dedicated workspace.
            </p>

            <div className="home-hero-actions">
              <Link to="/login" className="home-access-button">
                Access MOBA HR <span>→</span>
              </Link>
              <span className="home-access-note">
                Secure access for authorised team members
              </span>
            </div>

            <div className="home-hero-bottom">
              <span className="home-bottom-line" />
              <span>MADE FOR THE PEOPLE WHO MAKE MOBA</span>
            </div>
          </div>

          <div className="home-hero-art">
            <div className="home-art-circle home-art-circle-one" />
            <div className="home-art-circle home-art-circle-two" />

            <div className="home-art-card">
              <div className="home-art-card-top">
                <div>
                  <span className="home-art-overline">WELCOME TO</span>
                  <h2>MOBA HR</h2>
                </div>
                <span className="home-art-mark">M</span>
              </div>

              <div className="home-art-divider" />

              <p className="home-art-message">
                People first.
                <br />
                <span>Everything in order.</span>
              </p>

              <div className="home-art-illustration">
                <div className="home-person person-one">
                  <span className="person-head" />
                  <span className="person-body" />
                </div>
                <div className="home-person person-two">
                  <span className="person-head" />
                  <span className="person-body" />
                </div>
                <div className="home-person person-three">
                  <span className="person-head" />
                  <span className="person-body" />
                </div>
                <div className="home-art-sun" />
              </div>

              <div className="home-art-card-bottom">
                <span>ONE TEAM</span>
                <span>ONE WORKSPACE</span>
              </div>
            </div>

            {/* <div className="home-floating-note home-floating-top">
              <span className="home-floating-icon">✓</span>
              <span>
                <strong>Organised</strong>
                <small>Employee records</small>
              </span>
            </div> */}

            {/* <div className="home-floating-note home-floating-bottom">
              <span className="home-floating-icon orange">↗</span>
              <span>
                <strong>All together</strong>
                <small>HR essentials</small>
              </span>
            </div> */}

            {/* <span className="home-art-caption">MOBA · EST. WITH CARE</span> */}
          </div>
        </section>

        
        <footer className="home-footer">
          <div className="home-footer-brand">
            <span className="home-footer-mark">M</span>
            <span>MOBA HR</span>
          </div>

          <span className="home-footer-copy">
            © {new Date().getFullYear()} MOBA Korean Resto Cafe
          </span>

          <div className="home-footer-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            {/* <Link to="/login">Team Login ↗</Link> */}
          </div>
        </footer>
      </div>
    </main>
  );
}
