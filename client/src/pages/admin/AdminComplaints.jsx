import { useEffect, useState } from "react";
import api from "../../services/api";
import ImageEvidence from "../../components/ImageEvidence";
import DashboardLayout from "../dashboards/DashboardLayout";

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const query = status ? `?status=${encodeURIComponent(status)}` : "";
      const [complaintResponse, staffResponse] = await Promise.all([
        api.get(`/admin/complaints${query}`),
        api.get("/admin/accounts")
      ]);

      setComplaints(complaintResponse.data.complaints);
      setStaff(staffResponse.data.users);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load admin data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [status]);

  const assignStaff = async (complaintId, staffId) => {
    if (!staffId) return;

    try {
      await api.patch(`/admin/complaints/${complaintId}/assign`, {
        staffId
      });

      setMessage("Complaint assigned successfully.");
      await loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Assignment failed."
      );
    }
  };

  const getAvailableStaff = (complaint) => {
    return staff.filter((member) => {
      if (complaint.domain === "CAMPUS") {
        return member.role === "CAMPUS_STAFF";
      }

      return (
        member.role === "HOSTEL_STAFF" &&
        member.hostelWing === complaint.hostelWing
      );
    });
  };

  const getStatusClass = (value) =>
    value?.toLowerCase().replaceAll("_", "-");

  return (
    <DashboardLayout
      title="Manage Complaints"
      subtitle="Review domain complaints, inspect photo evidence, and assign eligible staff."
    >
      <div className="page-header-bar">
        <div>
          <span className="page-eyebrow">FILTER BY STATUS</span>
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            background: "#ffffff",
            fontWeight: 600,
            color: "#1e293b"
          }}
        >
          <option value="">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="AWAITING_CONFIRMATION">Awaiting Confirmation</option>
          <option value="RESOLVED">Resolved</option>
          <option value="REOPENED">Reopened</option>
        </select>
      </div>

      {message && <div className="resolution-message">{message}</div>}

      {loading ? (
        <div className="empty-state">
          <p>Loading complaints...</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="empty-state">
          <h3>No complaints found</h3>
          <p>There are no complaints matching the selected status filter.</p>
        </div>
      ) : (
        <div className="complaint-list">
          {complaints.map((complaint) => {
            const availableStaff = getAvailableStaff(complaint);

            return (
              <div className="complaint-item" key={complaint._id}>
                <div className="complaint-item-top">
                  <span className="complaint-id">{complaint.complaintId}</span>
                  <span
                    className={`status-badge ${getStatusClass(
                      complaint.status
                    )}`}
                  >
                    {complaint.status.replaceAll("_", " ")}
                  </span>
                </div>

                <h3>{complaint.title}</h3>
                <p className="complaint-description">{complaint.description}</p>

                <div className="complaint-meta">
                  <span>
                    Domain: {complaint.domain}
                    {complaint.hostelWing && ` - ${complaint.hostelWing}`}
                  </span>
                  <span>Category: {complaint.category}</span>
                  <span>Priority: {complaint.priority}</span>
                  <span>
                    Student: {complaint.studentId?.name || "Student"}
                  </span>
                  <span>
                    Assigned to: {complaint.assignedTo?.name || "Not assigned"}
                  </span>
                </div>

                <ImageEvidence
                  beforeImages={complaint.beforeImages || []}
                  afterImages={complaint.afterImages || []}
                />

                {["SUBMITTED", "ASSIGNED", "REOPENED"].includes(
                  complaint.status
                ) && (
                  <div className="staff-action-box">
                    <label>Assign Staff Member</label>

                    <select
                      defaultValue=""
                      onChange={(e) =>
                        assignStaff(complaint._id, e.target.value)
                      }
                    >
                      <option value="">Select eligible staff member...</option>

                      {availableStaff.map((member) => (
                        <option key={member._id} value={member._id}>
                          {member.name}
                        </option>
                      ))}
                    </select>

                    {availableStaff.length === 0 && (
                      <p className="form-hint">
                        No eligible staff accounts available in this domain/wing.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}