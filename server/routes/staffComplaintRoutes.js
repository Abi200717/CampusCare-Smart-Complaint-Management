const express = require("express");
const {
  getMyAssignedComplaints,
  updateComplaintStatus
} = require("../controllers/staffComplaintController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const staffRoles = ["CAMPUS_STAFF", "HOSTEL_STAFF"];

router.get("/", protect, authorize(...staffRoles), getMyAssignedComplaints);
router.patch(
  "/:id/status",
  protect,
  authorize(...staffRoles),
  updateComplaintStatus
);

module.exports = router;