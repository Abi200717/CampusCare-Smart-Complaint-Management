const fs = require("fs");
const path = require("path");
const Complaint = require("../models/Complaint");

// GET /api/staff/complaints
const getMyAssignedComplaints = async (req, res) => {
  try {
    const staff = req.user;
    const query = { assignedTo: staff._id };

    if (staff.role === "CAMPUS_STAFF") {
      query.domain = "CAMPUS";
    } else if (staff.role === "HOSTEL_STAFF") {
      if (!["MENS", "LADIES"].includes(staff.hostelWing)) {
        return res.status(403).json({
          message: "Your account does not have a valid hostel wing."
        });
      }
      query.domain = "HOSTEL";
      query.hostelWing = staff.hostelWing;
    } else {
      return res.status(403).json({
        message: "You are not authorized to access staff complaints."
      });
    }

    const complaints = await Complaint.find(query)
      .populate("studentId", "name registerNumber email")
      .populate("assignedBy", "name")
      .sort({ assignedAt: -1 });

    const [total, assigned, inProgress, awaitingConfirmation] = await Promise.all([
      Complaint.countDocuments(query),
      Complaint.countDocuments({ ...query, status: "ASSIGNED" }),
      Complaint.countDocuments({ ...query, status: "IN_PROGRESS" }),
      Complaint.countDocuments({ ...query, status: "AWAITING_CONFIRMATION" })
    ]);

    return res.status(200).json({
      complaints,
      counts: {
        total,
        assigned,
        inProgress,
        awaitingConfirmation
      }
    });
  } catch (error) {
    console.error("Get staff complaints error:", error);
    return res.status(500).json({
      message: "Unable to fetch assigned complaints."
    });
  }
};

// PATCH /api/staff/complaints/:id/status
const updateComplaintStatus = async (req, res) => {
  const cleanupUploadedFiles = () => {
    (req.files || []).forEach((file) => {
      fs.unlink(
        path.join(__dirname, "../uploads/complaints", file.filename),
        () => {}
      );
    });
  };

  try {
    const { id } = req.params;
    const { status, remarks } = req.body;
    const staff = req.user;

    const uploadedAfterImages = (req.files || []).map((file) => ({
      url: `/uploads/complaints/${file.filename}`,
      originalName: file.originalname,
      uploadedAt: new Date(),
      uploadedBy: staff._id
    }));

    if (!["IN_PROGRESS", "AWAITING_CONFIRMATION"].includes(status)) {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Invalid staff status update."
      });
    }

    if (!remarks || !remarks.trim()) {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Please provide remarks for this update."
      });
    }

    if (status === "AWAITING_CONFIRMATION" && uploadedAfterImages.length === 0) {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Please upload at least one completion proof image."
      });
    }

    const complaint = await Complaint.findOne({
      _id: id,
      assignedTo: staff._id
    });

    if (!complaint) {
      cleanupUploadedFiles();
      return res.status(404).json({
        message: "Assigned complaint not found."
      });
    }

    if (staff.role === "CAMPUS_STAFF" && complaint.domain !== "CAMPUS") {
      cleanupUploadedFiles();
      return res.status(403).json({
        message: "You cannot update this complaint."
      });
    }

    if (
      staff.role === "HOSTEL_STAFF" &&
      (complaint.domain !== "HOSTEL" ||
        complaint.hostelWing !== staff.hostelWing)
    ) {
      cleanupUploadedFiles();
      return res.status(403).json({
        message: "You cannot update complaints outside your hostel wing."
      });
    }

    if (
      status === "IN_PROGRESS" &&
      !["ASSIGNED", "REOPENED"].includes(complaint.status)
    ) {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Only assigned or reopened complaints can be moved to In Progress."
      });
    }

    if (
      status === "AWAITING_CONFIRMATION" &&
      complaint.status !== "IN_PROGRESS"
    ) {
      cleanupUploadedFiles();
      return res.status(400).json({
        message: "Only in-progress complaints can await confirmation."
      });
    }

    if (status === "AWAITING_CONFIRMATION") {
      complaint.afterImages.push(...uploadedAfterImages);
    }

    complaint.status = status;
    complaint.statusHistory.push({
      status,
      changedAt: new Date(),
      remarks: remarks.trim(),
      changedBy: staff._id,
      actorRole: staff.role
    });

    await complaint.save();

    return res.status(200).json({
      message: "Complaint status updated successfully.",
      complaint
    });
  } catch (error) {
    cleanupUploadedFiles();
    console.error("Update staff complaint error:", error);
    return res.status(500).json({
      message: "Unable to update complaint status."
    });
  }
};

module.exports = {
  getMyAssignedComplaints,
  updateComplaintStatus
};