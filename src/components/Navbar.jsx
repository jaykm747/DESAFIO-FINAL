import { useNavigate, useLocation } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const userId = localStorage.getItem('userId');
  const profileLink = localStorage.getItem('profileLink');
  const name = localStorage.getItem('name');

  function getInitial() {
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  const perfilPath = `/perfil/${userId}`;
  const isPerfilActive = location.pathname.startsWith('/perfil');

  return (
    <aside className="app-sidebar">
      <div className="sidebar-header">
        <button className="sidebar-back-btn" onClick={() => navigate(-1)}>←</button>
        <div className="sidebar-brand">
          <div className="auth-brand-icon">∞</div>
          <span className="auth-brand-name">Teachgram</span>
        </div>
      </div>

      <nav className="sidebar-nav-list">
        <button
          className={`sidebar-nav-btn ${location.pathname === '/feed' ? 'active' : ''}`}
          onClick={() => navigate('/feed')}
        >
          <span className="sidebar-nav-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </span>
          Feed
        </button>

        <button
          className={`sidebar-nav-btn ${location.pathname === '/amigos' ? 'active' : ''}`}
          onClick={() => navigate('/amigos')}
        >
          <span className="sidebar-nav-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 00-3-3.87"/>
              <path d="M16 3.13a4 4 0 010 7.75"/>
            </svg>
          </span>
          Amigos
        </button>

        <button
          className={`sidebar-nav-btn ${isPerfilActive ? 'active' : ''}`}
          onClick={() => navigate(perfilPath)}
        >
          <div className="sidebar-profile-avatar">
            {profileLink
              ? <img src={profileLink} alt="perfil" onError={e => { e.target.style.display = 'none'; }} />
              : getInitial()
            }
          </div>
          Perfil
        </button>

        <button
          className={`sidebar-nav-btn ${location.pathname === '/editar-perfil' ? 'active' : ''}`}
          onClick={() => navigate('/editar-perfil')}
        >
          <span className="sidebar-nav-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
            </svg>
          </span>
          Configurações
        </button>

        <button
          className="sidebar-nav-btn"
          onClick={() => navigate('/feed?new=1')}
        >
          <span className="sidebar-nav-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="16"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
          </span>
          Criar
        </button>
      </nav>
    </aside>
  );
}

export default Navbar;
