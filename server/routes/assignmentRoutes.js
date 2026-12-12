const express = require("express");
const { assignComplaint } = require("../controllers/assignmentController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.patch(
  "/:id/assign",
  protect,
  authorize("CAMPUS_ADMIN", "HOSTEL_ADMIN", "SUPER_ADMIN"),
  assignComplaint
);

module.exports = router;