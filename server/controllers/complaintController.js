const fs = require("fs");
const path = require("path");
const Complaint = require("../models/Complaint");

// POST: Submit a new complaint
const createComplaint = async (req, res) => {
  const cleanupUploadedFiles = () => {
    (req.files || []).forEach((file) => {
      fs.unlink(
        path.join(__dirname, "../uploads/complaints", file.filename),
        () => {}
      );
    });
  };

  try {
    const { domain, category, title, description, priority, location } = req.body;

    // Required fields
    if (!domain || !category || !title || !description) {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Please provide all required complaint details."
      });
    }

    // Validate domain
    if (!["CAMPUS", "HOSTEL"].includes(domain)) {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Invalid complaint domain."
      });
    }

    // Enforce Day Scholar vs Hosteller & assign hostelWing from user profile
    let hostelWing = undefined;

    if (domain === "HOSTEL") {
      if (req.user.studentType !== "HOSTELLER") {
        cleanupUploadedFiles();
        return res.status(403).json({
          message: "Day scholars can only submit campus complaints."
        });
      }

      hostelWing = req.user.hostelDetails?.hostelWing;

      if (!["MENS", "LADIES"].includes(hostelWing)) {
        cleanupUploadedFiles();
        return res.status(400).json({
          message: "Your hostel wing is missing from your profile."
        });
      }
    }

    // Validate category
    const allowedCategories = [
      "ELECTRICAL",
      "PLUMBING",
      "CLEANLINESS",
      "FURNITURE",
      "INTERNET",
      "WATER_SUPPLY",
      "LIGHTING",
      "CLASSROOM",
      "RESTROOM",
      "HOSTEL_MAINTENANCE",
      "OTHER"
    ];

    if (!allowedCategories.includes(category)) {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Invalid complaint category."
      });
    }

    // Validate priority
    const selectedPriority = priority || "MEDIUM";

    if (!["LOW", "MEDIUM", "HIGH"].includes(selectedPriority)) {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Invalid priority."
      });
    }

    // Parse & validate location (supports FormData JSON strings and plain objects)
    let parsedLocation = location;
    if (typeof parsedLocation === "string") {
      try {
        parsedLocation = JSON.parse(parsedLocation);
      } catch {
        cleanupUploadedFiles();
        return res.status(400).json({
          message: "Invalid location format."
        });
      }
    }

    if (!parsedLocation || typeof parsedLocation !== "object") {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Location details are required."
      });
    }

    if (
      domain === "CAMPUS" &&
      (!parsedLocation.building || !parsedLocation.area)
    ) {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Campus building and area are required."
      });
    }

    if (
      domain === "HOSTEL" &&
      (!parsedLocation.hostelName ||
        !parsedLocation.hostelBlock ||
        !parsedLocation.roomNumber)
    ) {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Hostel name, block and room number are required."
      });
    }

    // Prepare uploaded before-repair evidence
    const beforeImages = (req.files || []).map((file) => ({
      url: `/uploads/complaints/${file.filename}`,
      originalName: file.originalname,
      uploadedAt: new Date(),
      uploadedBy: req.user._id
    }));

    // Generate complaint ID
    const complaintId = await Complaint.generateComplaintId();

    // Create complaint
    const complaint = await Complaint.create({
      complaintId,
      studentId: req.user._id,
      domain,
      hostelWing,
      category,
      title,
      description,
      priority: selectedPriority,
      location: parsedLocation,
      beforeImages,
      status: "SUBMITTED",
      statusHistory: [
        {
          status: "SUBMITTED",
          changedAt: new Date(),
          remarks: "Complaint submitted by student.",
          changedBy: req.user._id,
          actorRole: req.user.role
        }
      ]
    });

    return res.status(201).json({
      message: "Complaint submitted successfully!",
      complaint
    });
  } catch (error) {
    cleanupUploadedFiles();
    console.error("Create complaint error:", error);
    return res.status(500).json({
      message: "Unable to submit complaint."
    });
  }
};

// GET: Retrieve complaints belonging to logged-in student
const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      studentId: req.user._id
    })
      .populate("assignedTo", "name email role hostelWing")
      .populate("assignedBy", "name email")
      .populate("statusHistory.changedBy", "name role")
      .sort({ createdAt: -1 });

    const counts = {
      total: complaints.length,
      submitted: 0,
      assigned: 0,
      inProgress: 0,
      awaitingConfirmation: 0,
      resolved: 0,
      reopened: 0
    };

    complaints.forEach((complaint) => {
      switch (complaint.status) {
        case "SUBMITTED":
          counts.submitted++;
          break;
        case "ASSIGNED":
          counts.assigned++;
          break;
        case "IN_PROGRESS":
          counts.inProgress++;
          break;
        case "AWAITING_CONFIRMATION":
          counts.awaitingConfirmation++;
          break;
        case "RESOLVED":
          counts.resolved++;
          break;
        case "REOPENED":
          counts.reopened++;
          break;
        default:
          break;
      }
    });

    return res.status(200).json({
      complaints,
      counts
    });
  } catch (error) {
    console.error("Get complaints error:", error);
    return res.status(500).json({
      message: "Unable to retrieve complaints."
    });
  }
};

module.exports = {
  createComplaint,
  getMyComplaints
};