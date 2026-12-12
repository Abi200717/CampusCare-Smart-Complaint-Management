const express = require("express");
const {
  getAdminComplaints
} = require("../controllers/adminComplaintController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Only Campus Admin, Hostel Admin and Super Admin can access admin complaints
router.get(
  "/",
  protect,
  authorize("CAMPUS_ADMIN", "HOSTEL_ADMIN", "SUPER_ADMIN"),
  getAdminComplaints
);

module.exports = router;