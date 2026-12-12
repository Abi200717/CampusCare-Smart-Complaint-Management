import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    registerNumber: "",
    email: "",
    password: "",
    studentType: "DAY_SCHOLAR",
    department: "ECE",
    year: "3",
    hostelName: "",
    block: "",
    roomNumber: "",
    hostelWing: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const details = {
      name: form.name,
      registerNumber: form.registerNumber,
      email: form.email,
      password: form.password,
      studentType: form.studentType,
      department: form.department,
      year: Number(form.year)
    };

    if (form.studentType === "HOSTELLER") {
      details.hostelDetails = {
        hostelName: form.hostelName,
        block: form.block,
        roomNumber: form.roomNumber,
        hostelWing: form.hostelWing
      };
    }

    try {
      await register(details);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">
        <div className="brand-icon">C</div>

        <h1>Create Account</h1>
        <p className="subtitle">
          Join CampusCare to manage campus complaints
        </p>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            name="name"
            placeholder="Enter your full name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label>Register Number</label>
          <input
            name="registerNumber"
            placeholder="Enter register number"
            value={form.registerNumber}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Minimum 8 characters"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            required
          />

          <label>Student Type</label>
          <select
            name="studentType"
            value={form.studentType}
            onChange={handleChange}
          >
            <option value="DAY_SCHOLAR">Day Scholar</option>
            <option value="HOSTELLER">Hosteller</option>
          </select>

          <label>Department</label>
          <select
            name="department"
            value={form.department}
            onChange={handleChange}
          >
            <option value="ECE">ECE</option>
            <option value="CSE">CSE</option>
            <option value="EEE">EEE</option>
            <option value="MECH">Mechanical</option>
            <option value="CIVIL">Civil</option>
            <option value="IT">IT</option>
            <option value="OTHER">Other</option>
          </select>

          <label>Year of Study</label>
          <select
            name="year"
            value={form.year}
            onChange={handleChange}
          >
            <option value="1">First Year</option>
            <option value="2">Second Year</option>
            <option value="3">Third Year</option>
            <option value="4">Fourth Year</option>
          </select>

          {form.studentType === "HOSTELLER" && (
            <>
              <h3>Hostel Information</h3>

              <label>Hostel Wing</label>
              <select
                name="hostelWing"
                value={form.hostelWing}
                onChange={handleChange}
                required
              >
                <option value="">Select Hostel Wing</option>
                <option value="MENS">Men's Hostel</option>
                <option value="LADIES">Ladies' Hostel</option>
              </select>

              <label>Hostel Name</label>
              <input
                name="hostelName"
                value={form.hostelName}
                onChange={handleChange}
                required
              />

              <label>Block</label>
              <input
                name="block"
                value={form.block}
                onChange={handleChange}
                required
              />

              <label>Room Number</label>
              <input
                name="roomNumber"
                value={form.roomNumber}
                onChange={handleChange}
                required
              />
            </>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="auth-footer">
          Already registered?{" "}
          <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;