const express = require("express");
const {
  createComplaint,
  getMyComplaints
} = require("../controllers/complaintController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { confirmResolution } = require("../controllers/resolutionController");
const { uploadBeforeImages } = require("../middleware/uploadMiddleware");

const router = express.Router();

// Only authenticated students can submit complaints
router.post(
  "/",
  protect,
  authorize("STUDENT"),
  uploadBeforeImages,
  createComplaint
);

// Students can view only their own complaints
router.get("/my", protect, authorize("STUDENT"), getMyComplaints);
router.patch(
  "/:id/confirm-resolution",
  protect,
  authorize("STUDENT"),
  confirmResolution
);

module.exports = router;