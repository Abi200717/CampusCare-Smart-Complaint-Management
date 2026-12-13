const Complaint = require("../models/Complaint");
const User = require("../models/User");

// PATCH /api/admin/complaints/:id/assign
const assignComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { staffId } = req.body;
    const admin = req.user;

    if (!staffId) {
      return res.status(400).json({
        message: "Staff ID is required."
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found."
      });
    }

    const staff = await User.findById(staffId);

    if (!staff || staff.isActive === false) {
      return res.status(404).json({
        message: "Active staff account not found."
      });
    }

    // Campus Admin: campus complaints to campus staff only
    if (admin.role === "CAMPUS_ADMIN") {
      if (complaint.domain !== "CAMPUS") {
        return res.status(403).json({
          message: "You can only assign campus complaints."
        });
      }

      if (staff.role !== "CAMPUS_STAFF") {
        return res.status(403).json({
          message: "Campus complaints must be assigned to Campus Staff."
        });
      }
    }
    // Hostel Admin: own-wing hostel complaints to same-wing staff
    else if (admin.role === "HOSTEL_ADMIN") {
      if (!["MENS", "LADIES"].includes(admin.hostelWing)) {
        return res.status(403).json({
          message: "Your account does not have a valid hostel wing."
        });
      }

      if (
        complaint.domain !== "HOSTEL" ||
        complaint.hostelWing !== admin.hostelWing
      ) {
        return res.status(403).json({
          message: "You cannot assign complaints outside your hostel wing."
        });
      }

      if (
        staff.role !== "HOSTEL_STAFF" ||
        staff.hostelWing !== admin.hostelWing
      ) {
        return res.status(403).json({
          message: "You can only assign complaints to staff in your hostel wing."
        });
      }
    }
    // Super Admin can assign to matching staff across domains/wings
    else if (admin.role === "SUPER_ADMIN") {
      if (complaint.domain === "CAMPUS" && staff.role !== "CAMPUS_STAFF") {
        return res.status(400).json({
          message: "Campus complaints require Campus Staff."
        });
      }

      if (
        complaint.domain === "HOSTEL" &&
        (staff.role !== "HOSTEL_STAFF" ||
          staff.hostelWing !== complaint.hostelWing)
      ) {
        return res.status(400).json({
          message: "Hostel complaints require staff from the same hostel wing."
        });
      }
    } else {
      return res.status(403).json({
        message: "You cannot assign complaints."
      });
    }

    if (!["SUBMITTED", "ASSIGNED", "REOPENED"].includes(complaint.status)) {
      return res.status(400).json({
        message: "This complaint cannot be assigned in its current status."
      });
    }

    complaint.assignedTo = staff._id;
    complaint.assignedBy = admin._id;
    complaint.assignedAt = new Date();
    complaint.status = "ASSIGNED";

    complaint.statusHistory.push({
  status: "ASSIGNED",
  changedAt: new Date(),
  remarks: `Assigned to ${staff.name}.`,
  changedBy: admin._id,
  actorRole: admin.role
});

    await complaint.save();

    const updatedComplaint = await Complaint.findById(complaint._id)
      .populate("studentId", "name registerNumber")
      .populate("assignedTo", "name email role hostelWing")
      .populate("assignedBy", "name email");

    return res.status(200).json({
      message: "Complaint assigned successfully.",
      complaint: updatedComplaint
    });
  } catch (error) {
    console.error("Complaint assignment error:", error);
    return res.status(500).json({
      message: "Unable to assign complaint."
    });
  }
};

module.exports = {
  assignComplaint
};