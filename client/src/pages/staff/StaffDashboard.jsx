import { useEffect, useState } from "react";
import api from "../../services/api";

export default function StaffDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    assigned: 0,
    inProgress: 0,
    awaitingConfirmation: 0
  });
  const [remarks, setRemarks] = useState({});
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

    try {
      await api.patch(`/staff/complaints/${complaintId}/status`, {
        status,
        remarks: remark
      });

      setMessage("Complaint updated successfully.");
      setRemarks((old) => ({
        ...old,
        [complaintId]: ""
      }));

      await loadTasks();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to update complaint."
      );
    }
  };

  return (
    <div className="complaint-page">
      <h2>My Assigned Tasks</h2>
      <p>Manage complaints assigned to you.</p>

      {message && <p>{message}</p>}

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
        <p>Loading tasks...</p>
      ) : complaints.length === 0 ? (
        <p>No tasks assigned to you currently.</p>
      ) : (
        <div className="complaint-list">
          {complaints.map((complaint) => (
            <div className="complaint-item" key={complaint._id}>
              <h3>{complaint.title}</h3>

              <p>{complaint.complaintId}</p>
              <p>{complaint.description}</p>

              <p>
                <strong>Domain:</strong> {complaint.domain}
                {complaint.hostelWing && ` - ${complaint.hostelWing}`}
              </p>

              <p>
                <strong>Student:</strong>{" "}
                {complaint.studentId?.name || "Student"}
              </p>

              <p>
                <strong>Status:</strong> {complaint.status.replaceAll("_", " ")}
              </p>

              {["ASSIGNED", "IN_PROGRESS", "REOPENED"].includes(
                complaint.status
              ) ? (
                <>
                  <label>Work Remarks</label>

                  <textarea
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

                  {["ASSIGNED", "REOPENED"].includes(complaint.status) && (
                    <button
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
                      onClick={() =>
                        updateStatus(complaint._id, "AWAITING_CONFIRMATION")
                      }
                    >
                      Submit for Student Confirmation
                    </button>
                  )}
                </>
              ) : (
                <p>Waiting for student confirmation.</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}