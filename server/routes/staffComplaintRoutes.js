const express = require("express");
const {
  getMyAssignedComplaints,
  updateComplaintStatus
} = require("../controllers/staffComplaintController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { uploadAfterImages } = require("../middleware/uploadMiddleware");

const router = express.Router();

const staffRoles = ["CAMPUS_STAFF", "HOSTEL_STAFF"];

router.get("/", protect, authorize(...staffRoles), getMyAssignedComplaints);

router.patch(
  "/:id/status",
  protect,
  authorize("CAMPUS_STAFF", "HOSTEL_STAFF"),
  uploadAfterImages,
  updateComplaintStatus
);

module.exports = router;