import { useAuth } from "../../context/AuthContext";

function DashboardLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth();

  return (
    <div className="dashboard-page">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">C</div>
          <h2>CampusCare</h2>
        </div>

        <div className="sidebar-menu">
          <p className="menu-heading">WORKSPACE</p>

          <div className="menu-item active">
            <span>▦</span> Dashboard
          </div>

          <div className="menu-item">
            <span>▤</span> Complaints
          </div>

          <div className="menu-item">
            <span>♧</span> Notifications
          </div>

          <div className="menu-item">
            <span>⚙</span> Settings
          </div>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          <div className="profile-info">
            <strong>{user?.name}</strong>
            <small>{user?.role?.replaceAll("_", " ")}</small>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <h3>CampusCare</h3>
            <p>Smart Campus Management</p>
          </div>

          <button className="logout-button" onClick={logout}>
            Logout
          </button>
        </header>

        <section className="dashboard-content">
          <div className="welcome-section">
            <div>
              <p className="welcome-label">OVERVIEW</p>

              <h1>{title}</h1>

              <p className="welcome-subtitle">{subtitle}</p>
            </div>
          </div>

          {children}
        </section>
      </main>
    </div>
  );
}

export default DashboardLayout;