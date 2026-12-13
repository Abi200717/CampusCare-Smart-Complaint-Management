import { useEffect, useState } from "react";
import api from "../../services/api";
import ImageEvidence from "../../components/ImageEvidence";
import DashboardLayout from "../dashboards/DashboardLayout";

export default function SuperAdminMonitoring() {
  const [filter, setFilter] = useState("ALL");
  const [complaints, setComplaints] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    submitted: 0,
    inProgress: 0,
    resolved: 0
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const filters = {
    ALL: "",
    CAMPUS: "?domain=CAMPUS",
    MENS: "?domain=HOSTEL&hostelWing=MENS",
    LADIES: "?domain=HOSTEL&hostelWing=LADIES"
  };

  const loadMonitoringData = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await api.get(`/admin/complaints${filters[filter]}`);
      setComplaints(response.data.complaints);
      setCounts(response.data.filteredCounts || response.data.counts);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load monitoring data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMonitoringData();
  }, [filter]);

  const filterButtons = [
    { value: "ALL", label: "All Complaints" },
    { value: "CAMPUS", label: "Campus" },
    { value: "MENS", label: "Men's Hostel" },
    { value: "LADIES", label: "Ladies' Hostel" }
  ];

  const getStatusClass = (value) =>
    value?.toLowerCase().replaceAll("_", "-");

  return (
    <DashboardLayout
      title="Central Monitoring"
      subtitle="Monitor campus and hostel operations across all domains and wings."
    >
      <div className="monitoring-filters">
        {filterButtons.map((item) => (
          <button
            key={item.value}
            className={
              filter === item.value ? "filter-button active" : "filter-button"
            }
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {message && <div className="resolution-message">{message}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{counts.total}</h3>
          <p>Total Complaints</p>
        </div>

        <div className="stat-card">
          <h3>{counts.submitted}</h3>
          <p>Submitted / Unassigned</p>
        </div>

        <div className="stat-card">
          <h3>{counts.inProgress}</h3>
          <p>In Progress</p>
        </div>

        <div className="stat-card">
          <h3>{counts.resolved}</h3>
          <p>Resolved</p>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>
          {filterButtons.find((item) => item.value === filter)?.label}
        </h2>

        {loading ? (
          <div className="empty-state">
            <p>Loading complaints...</p>
          </div>
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            <h3>No complaints available</h3>
            <p>There are no complaints recorded in this category yet.</p>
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
                  <span>
                    Assigned Staff:{" "}
                    {complaint.assignedTo?.name || "Not assigned"}
                  </span>
                </div>

                <ImageEvidence
                  beforeImages={complaint.beforeImages || []}
                  afterImages={complaint.afterImages || []}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}