const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const adminComplaintRoutes = require("./routes/adminComplaintRoutes");
const accountRoutes = require("./routes/accountRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const staffComplaintRoutes = require("./routes/staffComplaintRoutes");
const path = require("path");
const analyticsRoutes = require("./routes/analyticsRoutes");

dotenv.config();

const app = express();

// Middleware
const allowedOrigins = [
  "http://localhost:5173",
  "https://campus-care-smart-complaint-managem-seven.vercel.app",
  process.env.CLIENT_URL,
]
  .filter(Boolean)
  .map((url) => url.trim().replace(/\/+$/, ""));

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/admin/complaints", adminComplaintRoutes);
app.use("/api/admin/accounts", accountRoutes);
app.use("/api/admin/complaints", assignmentRoutes);
app.use("/api/staff/complaints", staffComplaintRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/analytics", analyticsRoutes);

// Connect to MongoDB
connectDB();

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to CampusCare Backend!",
    status: "Server is running"
  });
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});