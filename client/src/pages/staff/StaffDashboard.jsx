import { useEffect, useState } from "react";
import api from "../../services/api";
import ImageEvidence from "../../components/ImageEvidence";
import DashboardLayout from "../dashboards/DashboardLayout";

export default function StaffDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    assigned: 0,
    inProgress: 0,
    awaitingConfirmation: 0
  });
  const [remarks, setRemarks] = useState({});
  const [afterImages, setAfterImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadTasks = async () => {
    try {
      const response = await api.get("/staff/complaints");
      setComplaints(response.data.complaints);
      setCounts(response.data.counts);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load tasks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const updateStatus = async (complaintId, status) => {
    const remark = remarks[complaintId]?.trim();

    if (!remark) {
      setMessage("Please enter remarks before updating the status.");
      return;
    }

    const selectedFiles = afterImages[complaintId] || [];
    if (status === "AWAITING_CONFIRMATION" && selectedFiles.length === 0) {
      setMessage("Please upload at least one completion proof photo.");
      return;
    }

    try {
      const data = new FormData();
      data.append("status", status);
      data.append("remarks", remark);

      if (status === "AWAITING_CONFIRMATION") {
        selectedFiles.forEach((file) => {
          data.append("afterImages", file);
        });
      }

      await api.patch(`/staff/complaints/${complaintId}/status`, data);

      setMessage("Complaint updated successfully.");
      setRemarks((old) => ({
        ...old,
        [complaintId]: ""
      }));
      setAfterImages((old) => ({
        ...old,
        [complaintId]: []
      }));

      await loadTasks();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to update complaint."
      );
    }
  };

  const getStatusClass = (status) =>
    status?.toLowerCase().replaceAll("_", "-");

  return (
    <DashboardLayout
      title="My Assigned Tasks"
      subtitle="Manage maintenance complaints assigned to you and submit completion proof."
    >
      {message && <div className="resolution-message">{message}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{counts.total}</h3>
          <p>Total Tasks</p>
        </div>

        <div className="stat-card">
          <h3>{counts.assigned}</h3>
          <p>Assigned</p>
        </div>

        <div className="stat-card">
          <h3>{counts.inProgress}</h3>
          <p>In Progress</p>
        </div>

        <div className="stat-card">
          <h3>{counts.awaitingConfirmation}</h3>
          <p>Awaiting Confirmation</p>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">
          <p>Loading assigned tasks...</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="empty-state">
          <h3>No tasks assigned currently</h3>
          <p>New complaints assigned to you by your administrator will appear here.</p>
        </div>
      ) : (
        <div className="complaint-list">
          {complaints.map((complaint) => (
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
              </div>

              <ImageEvidence
                beforeImages={complaint.beforeImages || []}
                afterImages={complaint.afterImages || []}
              />

              {["ASSIGNED", "IN_PROGRESS", "REOPENED"].includes(
                complaint.status
              ) ? (
                <div className="staff-action-box">
                  <label htmlFor={`remarks-${complaint._id}`}>
                    Work Remarks
                  </label>

                  <textarea
                    id={`remarks-${complaint._id}`}
                    rows="3"
                    placeholder="Describe the work completed or progress made..."
                    value={remarks[complaint._id] || ""}
                    onChange={(e) =>
                      setRemarks((old) => ({
                        ...old,
                        [complaint._id]: e.target.value
                      }))
                    }
                  />

                  {complaint.status === "IN_PROGRESS" && (
                    <div className="completion-upload">
                      <label htmlFor={`proof-${complaint._id}`}>
                        Upload Completion Proof Photos (Required)
                      </label>

                      <input
                        id={`proof-${complaint._id}`}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          if (files.length > 4) {
                            alert("You can upload a maximum of 4 images.");
                            e.target.value = "";
                            return;
                          }
                          if (
                            files.some((file) => file.size > 5 * 1024 * 1024)
                          ) {
                            alert("Each image must be 5 MB or smaller.");
                            e.target.value = "";
                            return;
                          }
                          setAfterImages((previous) => ({
                            ...previous,
                            [complaint._id]: files
                          }));
                        }}
                      />

                      <p className="form-hint">
                        {(afterImages[complaint._id] || []).length} image(s)
                        selected (Max 4 images, 5 MB each)
                      </p>
                    </div>
                  )}

                  <div className="action-row">
                    {["ASSIGNED", "REOPENED"].includes(complaint.status) && (
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() =>
                          updateStatus(complaint._id, "IN_PROGRESS")
                        }
                      >
                        {complaint.status === "REOPENED"
                          ? "Resume Work"
                          : "Start Work"}
                      </button>
                    )}

                    {complaint.status === "IN_PROGRESS" && (
                      <button
                        type="button"
                        className="btn-success"
                        onClick={() =>
                          updateStatus(complaint._id, "AWAITING_CONFIRMATION")
                        }
                      >
                        Submit for Student Confirmation
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="awaiting-banner">
                  Completion proof submitted — waiting for student confirmation.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}