import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h2>CampusCare</h2>

        <button onClick={logout}>
          Logout
        </button>
      </nav>

      <main className="dashboard-content">
        <h1>Hello, {user.name}!</h1>

        <p>
          Welcome to your CampusCare dashboard.
        </p>

        <div className="user-card">
          <h3>Your Account Information</h3>

          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Role:</strong> {user.role}</p>
          {user.studentType && (
            <p>
              <strong>Student Type:</strong> {user.studentType}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;