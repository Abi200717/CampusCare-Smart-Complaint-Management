import { useEffect, useState } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ImageEvidence from "../../components/ImageEvidence";

export default function AdminComplaints() {
  const { user } = useAuth();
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

  return (
    <div className="complaint-list-container">
      <div className="complaint-list-header">
        <div>
          <h2>Manage Complaints</h2>
          <p>View complaints and assign them to staff.</p>
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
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

      {message && <p>{message}</p>}

      {loading ? (
        <p>Loading complaints...</p>
      ) : complaints.length === 0 ? (
        <p>No complaints found.</p>
      ) : (
        <div className="complaint-list">
          {complaints.map((complaint) => {
            const availableStaff = getAvailableStaff(complaint);

            return (
              <div className="complaint-item" key={complaint._id}>
                <div className="complaint-item-top">
                  <strong>{complaint.complaintId}</strong>
                  <span>{complaint.status.replaceAll("_", " ")}</span>
                </div>

                <h3>{complaint.title}</h3>
                <p>{complaint.description}</p>

                <ImageEvidence
                  beforeImages={complaint.beforeImages || []}
                  afterImages={complaint.afterImages || []}
                />

                <p>
                  <strong>Domain:</strong> {complaint.domain}
                  {complaint.hostelWing && ` - ${complaint.hostelWing}`}
                </p>

                <p>
                  <strong>Student:</strong>{" "}
                  {complaint.studentId?.name || "Student"}
                </p>

                <p>
                  <strong>Assigned to:</strong>{" "}
                  {complaint.assignedTo?.name || "Not assigned"}
                </p>

                {["SUBMITTED", "ASSIGNED", "REOPENED"].includes(complaint.status) && (
                  <div>
                    <label>Assign Staff</label>

                    <select
                      defaultValue=""
                      onChange={(e) =>
                        assignStaff(complaint._id, e.target.value)
                      }
                    >
                      <option value="">Select staff member</option>

                      {availableStaff.map((member) => (
                        <option key={member._id} value={member._id}>
                          {member.name}
                        </option>
                      ))}
                    </select>

                    {availableStaff.length === 0 && (
                      <p>No eligible staff accounts available.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}