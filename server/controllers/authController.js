const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// STUDENT REGISTRATION
const registerUser = async (req, res) => {
  try {
    const {
      name,
      registerNumber,
      email,
      password,
      studentType,
      department,
      year,
      hostelDetails
    } = req.body;

    if (!name || !registerNumber || !email || !password || !studentType) {
      return res.status(400).json({
        message: "Please provide all required fields."
      });
    }

    if (!["DAY_SCHOLAR", "HOSTELLER"].includes(studentType)) {
      return res.status(400).json({
        message: "Invalid student type."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    if (
      studentType === "HOSTELLER" &&
      (!hostelDetails?.hostelName ||
        !hostelDetails?.block ||
        !hostelDetails?.roomNumber ||
        !["MENS", "LADIES"].includes(hostelDetails?.hostelWing))
    ) {
      return res.status(400).json({
        message: "Complete hostel details including hostel wing are required."
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: email.trim().toLowerCase() },
        { registerNumber }
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email or register number already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      registerNumber,
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      role: "STUDENT",
      studentType,
      department,
      year,
      hostelDetails:
        studentType === "HOSTELLER"
          ? {
              hostelName: hostelDetails.hostelName,
              block: hostelDetails.block,
              roomNumber: hostelDetails.roomNumber,
              hostelWing: hostelDetails.hostelWing
            }
          : undefined
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: "Registration successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentType: user.studentType,
        hostelDetails: user.hostelDetails,
        hostelWing: user.hostelWing
      }
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({
      message: "Registration failed."
    });
  }
};

// USER LOGIN
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    // Do not reveal whether the email exists
    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    // Wrong password is an authentication failure, not a server error
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentType: user.studentType,
        hostelDetails: user.hostelDetails,
        hostelWing: user.hostelWing
      }
    });
  } catch (error) {
    console.error("LOGIN SERVER ERROR:", error);
    return res.status(500).json({
      message: "Login failed."
    });
  }
};

// GET CURRENT USER
const getMe = async (req, res) => {
  return res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      studentType: req.user.studentType,
      hostelDetails: req.user.hostelDetails,
      hostelWing: req.user.hostelWing
    }
  });
};

module.exports = {
  registerUser,
  loginUser,
  getMe
};