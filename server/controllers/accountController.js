const bcrypt = require("bcryptjs");
const User = require("../models/User");

// POST /api/admin/accounts
const createManagedAccount = async (req, res) => {
  try {
    const { role, name, email, password, registerNumber, hostelWing } = req.body;

    const creator = req.user;

    // Determine which roles the logged-in admin may create.
    const allowedRoles = {
      SUPER_ADMIN: ["CAMPUS_ADMIN", "HOSTEL_ADMIN"],
      CAMPUS_ADMIN: ["CAMPUS_STAFF"],
      HOSTEL_ADMIN: ["HOSTEL_STAFF"]
    };

    if (!allowedRoles[creator.role]?.includes(role)) {
      return res.status(403).json({
        message: "You are not allowed to create this account role."
      });
    }

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    // Require hostel wing only for hostel roles.
    let accountWing;

    if (role === "HOSTEL_ADMIN") {
      if (creator.role === "SUPER_ADMIN") {
        if (!["MENS", "LADIES"].includes(hostelWing)) {
          return res.status(400).json({
            message: "Select MENS or LADIES hostel wing."
          });
        }

        accountWing = hostelWing;
      }
    }

    if (role === "HOSTEL_STAFF") {
      // Hostel staff automatically inherit their admin's wing.
      accountWing = creator.hostelWing;

      if (!["MENS", "LADIES"].includes(accountWing)) {
        return res.status(403).json({
          message: "Your account does not have a valid hostel wing."
        });
      }
    }

    if (role === "CAMPUS_ADMIN" || role === "CAMPUS_STAFF") {
      accountWing = undefined;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const userData = {
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      registerNumber: registerNumber?.trim() || undefined
    };

    if (role === "HOSTEL_ADMIN" || role === "HOSTEL_STAFF") {
      userData.hostelWing = accountWing;
    }

    const newUser = await User.create(userData);

    return res.status(201).json({
      message: "Account created successfully.",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        hostelWing: newUser.hostelWing || null
      }
    });
  } catch (error) {
    console.error("Create managed account error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with these unique details already exists."
      });
    }

    return res.status(500).json({
      message: "Unable to create account."
    });
  }
};

// GET /api/admin/accounts
const getManagedAccounts = async (req, res) => {
  try {
    const creator = req.user;
    let query = {};

    if (creator.role === "SUPER_ADMIN") {
      query.role = {
        $in: ["CAMPUS_ADMIN", "HOSTEL_ADMIN", "CAMPUS_STAFF", "HOSTEL_STAFF"]
      };
    } else if (creator.role === "CAMPUS_ADMIN") {
      query.role = "CAMPUS_STAFF";
    } else if (creator.role === "HOSTEL_ADMIN") {
      if (!["MENS", "LADIES"].includes(creator.hostelWing)) {
        return res.status(403).json({
          message: "Your account does not have a valid hostel wing."
        });
      }

      query.role = "HOSTEL_STAFF";
      query.hostelWing = creator.hostelWing;
    } else {
      return res.status(403).json({
        message: "You are not allowed to view managed accounts."
      });
    }

    const users = await User.find(query)
      .select("name email role hostelWing isActive createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      users
    });
  } catch (error) {
    console.error("Get managed accounts error:", error);

    return res.status(500).json({
      message: "Unable to fetch accounts."
    });
  }
};

module.exports = {
  createManagedAccount,
  getManagedAccounts
};