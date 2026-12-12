const express = require("express");
const {
  createComplaint,
  getMyComplaints
} = require("../controllers/complaintController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Only authenticated students can submit complaints
router.post("/", protect, authorize("STUDENT"), createComplaint);

// Students can view only their own complaints
router.get("/my", protect, authorize("STUDENT"), getMyComplaints);

module.exports = router;