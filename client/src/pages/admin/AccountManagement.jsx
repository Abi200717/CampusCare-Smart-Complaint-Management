import { useEffect, useState } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import DashboardLayout from "../dashboards/DashboardLayout";

export default function AccountManagement() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    registerNumber: "",
    role: "",
    hostelWing: "MENS"
  });

  const roles = {
    SUPER_ADMIN: ["CAMPUS_ADMIN", "HOSTEL_ADMIN"],
    CAMPUS_ADMIN: ["CAMPUS_STAFF"],
    HOSTEL_ADMIN: ["HOSTEL_STAFF"]
  };

  const allowedRoles = roles[user?.role] || [];

  const loadUsers = async () => {
    try {
      const response = await api.get("/admin/accounts");
      setUsers(response.data.users);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load accounts."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        registerNumber: form.registerNumber,
        role: form.role
      };

      if (form.role === "HOSTEL_ADMIN") {
        payload.hostelWing = form.hostelWing;
      }

      await api.post("/admin/accounts", payload);
      setMessage("Account created successfully!");

      setForm({
        name: "",
        email: "",
        password: "",
        registerNumber: "",
        role: "",
        hostelWing: "MENS"
      });

      await loadUsers();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to create account."
      );
    }
  };

  return (
    <DashboardLayout
      title="Account Management"
      subtitle="Create and manage admin or staff accounts under your authority."
    >
      {message && <div className="resolution-message">{message}</div>}

      <div className="complaint-form-card" style={{ marginBottom: "32px" }}>
        <h2>Create New Account</h2>
        <p className="complaint-subtitle">
          Assign the appropriate role and hostel wing scope for staff or sub-admins.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            name="name"
            placeholder="Enter full name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter official email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Temporary Password</label>
          <input
            type="password"
            name="password"
            placeholder="Minimum 8 characters"
            minLength="8"
            value={form.password}
            onChange={handleChange}
            required
          />

          <label>Register / Staff ID</label>
          <input
            name="registerNumber"
            value={form.registerNumber}
            onChange={handleChange}
            placeholder="Enter Staff/Admin ID (optional)"
          />

          <label>Account Role</label>
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            required
          >
            <option value="">Select role</option>
            {allowedRoles.map((role) => (
              <option key={role} value={role}>
                {role.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          {form.role === "HOSTEL_ADMIN" && user?.role === "SUPER_ADMIN" && (
            <>
              <label>Hostel Wing</label>
              <select
                name="hostelWing"
                value={form.hostelWing}
                onChange={handleChange}
              >
                <option value="MENS">Men's Hostel</option>
                <option value="LADIES">Ladies' Hostel</option>
              </select>
            </>
          )}

          {form.role === "HOSTEL_STAFF" && (
            <div className="hostel-note" style={{ marginTop: "14px" }}>
              Hostel Wing: <strong>{user?.hostelWing}</strong>{" "}
              (inherited from your Hostel Admin account)
            </div>
          )}

          <button type="submit">Create Account</button>
        </form>
      </div>

      <div className="dashboard-section">
        <h2>Managed Accounts ({users.length})</h2>

        {loading ? (
          <div className="empty-state">
            <p>Loading accounts...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <h3>No accounts created yet</h3>
            <p>Accounts you create using the form above will appear here.</p>
          </div>
        ) : (
          <div className="complaint-list">
            {users.map((item) => (
              <div className="complaint-item" key={item._id}>
                <div className="complaint-item-top">
                  <span className="complaint-id">
                    {item.role.replaceAll("_", " ")}
                  </span>
                  <span
                    className={`status-badge ${
                      item.isActive === false ? "reopened" : "resolved"
                    }`}
                  >
                    {item.isActive === false ? "Inactive" : "Active"}
                  </span>
                </div>

                <h3>{item.name}</h3>
                <p className="complaint-description">{item.email}</p>

                <div className="complaint-meta">
                  {item.registerNumber && (
                    <span>ID: {item.registerNumber}</span>
                  )}
                  {item.hostelWing && <span>Wing: {item.hostelWing}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}