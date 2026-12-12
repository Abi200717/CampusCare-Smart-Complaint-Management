import { useEffect, useState } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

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
    <div className="complaint-page">
      <div className="complaint-form-card">
        <h2>Account Management</h2>
        <p>Create and manage accounts under your authority.</p>

        {message && <p>{message}</p>}

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Temporary Password</label>
          <input
            type="password"
            name="password"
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
            <p>
              Hostel Wing: <strong>{user?.hostelWing}</strong>{" "}
              (inherited from your Hostel Admin account)
            </p>
          )}

          <button type="submit">Create Account</button>
        </form>
      </div>

      <div className="complaint-list-container">
        <h2>Managed Accounts</h2>

        {loading ? (
          <p>Loading accounts...</p>
        ) : users.length === 0 ? (
          <p>No accounts created yet.</p>
        ) : (
          users.map((item) => (
            <div className="complaint-item" key={item._id}>
              <h3>{item.name}</h3>
              <p>{item.email}</p>
              <p>{item.role.replaceAll("_", " ")}</p>
              {item.hostelWing && <p>Wing: {item.hostelWing}</p>}
              <p>Account: {item.isActive === false ? "Inactive" : "Active"}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}