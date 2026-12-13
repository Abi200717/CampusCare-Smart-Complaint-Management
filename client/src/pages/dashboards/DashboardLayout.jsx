import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function DashboardLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth();

  const isAdmin = ["CAMPUS_ADMIN", "HOSTEL_ADMIN", "SUPER_ADMIN"].includes(
    user?.role
  );

  const complaintsRoute =
    user?.role === "STUDENT"
      ? "/my-complaints"
      : user?.role === "SUPER_ADMIN"
      ? "/super-admin/monitoring"
      : isAdmin
      ? "/admin/complaints"
      : "/staff/dashboard";

  return (
    <div className="dashboard-page">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">C</div>
          <h2>CampusCare</h2>
        </div>

        <div className="sidebar-menu">
          <p className="menu-heading">WORKSPACE</p>

          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive ? "menu-item active" : "menu-item"
            }
          >
            <span>▦</span> Dashboard
          </NavLink>

          <NavLink
            to={complaintsRoute}
            className={({ isActive }) =>
              isActive ? "menu-item active" : "menu-item"
            }
          >
            <span>▤</span> Complaints
          </NavLink>

          {isAdmin && (
            <NavLink
              to="/analytics"
              className={({ isActive }) =>
                isActive ? "menu-item active" : "menu-item"
              }
            >
              <span>📊</span> Analytics & Reports
            </NavLink>
          )}

          {isAdmin && (
            <NavLink
              to="/admin/accounts"
              className={({ isActive }) =>
                isActive ? "menu-item active" : "menu-item"
              }
            >
              <span>⚙</span> Manage Accounts
            </NavLink>
          )}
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