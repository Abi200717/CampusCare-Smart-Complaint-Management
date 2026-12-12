const express = require("express");
const {
  createManagedAccount,
  getManagedAccounts
} = require("../controllers/accountController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const accountManagers = ["SUPER_ADMIN", "CAMPUS_ADMIN", "HOSTEL_ADMIN"];

router.post("/", protect, authorize(...accountManagers), createManagedAccount);
router.get("/", protect, authorize(...accountManagers), getManagedAccounts);

module.exports = router;