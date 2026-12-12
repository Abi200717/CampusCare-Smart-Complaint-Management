import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import DashboardLayout from "./DashboardLayout";

const dashboardConfig = {
  STUDENT: {
    title: "Student Dashboard",
    subtitle: "Track your complaints and campus services.",
    cards: [
      { title: "My Complaints", value: "—", icon: "📋" },
      { title: "Submitted", value: "—", icon: "⏳" },
      { title: "In Progress", value: "—", icon: "🔧" },
      { title: "Resolved", value: "—", icon: "✅" }
    ],
    actions: [
      "Submit New Complaint",
      "View My Complaints"
    ]
  },
  CAMPUS_ADMIN: {
    title: "Campus Admin Dashboard",
    subtitle: "Manage campus complaints and maintenance.",
    cards: [
      { title: "Total Complaints", value: "—", icon: "📋" },
      { title: "Unassigned", value: "—", icon: "📌" },
      { title: "In Progress", value: "—", icon: "🔧" },
      { title: "Resolved", value: "—", icon: "✅" }
    ],
    actions: [
      "View Campus Complaints",
      "Assign Campus Staff",
      "Manage Departments",
      "View Reports"
    ]
  },
  HOSTEL_ADMIN: {
    title: "Hostel Admin Dashboard",
    subtitle: "Manage hostel complaints and maintenance.",
    cards: [
      { title: "Hostel Complaints", value: "—", icon: "🏠" },
      { title: "Unassigned", value: "—", icon: "📌" },
      { title: "In Progress", value: "—", icon: "🔧" },
      { title: "Resolved", value: "—", icon: "✅" }
    ],
    actions: [
      "View Hostel Complaints",
      "Assign Hostel Staff",
      "Manage Hostel Maintenance",
      "View Reports"
    ]
  },
  CAMPUS_STAFF: {
    title: "Campus Staff Dashboard",
    subtitle: "Manage your assigned campus maintenance tasks.",
    cards: [
      { title: "Assigned Tasks", value: "—", icon: "📋" },
      { title: "Accepted", value: "—", icon: "📥" },
      { title: "In Progress", value: "—", icon: "🔧" },
      { title: "Completed Submissions", value: "—", icon: "✅" }
    ],
    actions: [
      "View Assigned Tasks",
      "Update Task Progress",
      "Submit Resolution Evidence"
    ]
  },
  HOSTEL_STAFF: {
    title: "Hostel Staff Dashboard",
    subtitle: "Manage your assigned hostel maintenance tasks.",
    cards: [
      { title: "Assigned Tasks", value: "—", icon: "📋" },
      { title: "Accepted", value: "—", icon: "📥" },
      { title: "In Progress", value: "—", icon: "🔧" },
      { title: "Completed Submissions", value: "—", icon: "✅" }
    ],
    actions: [
      "View Assigned Tasks",
      "Update Task Progress",
      "Submit Resolution Evidence"
    ]
  },
  SUPER_ADMIN: {
    title: "Super Admin Dashboard",
    subtitle: "Monitor campus and hostel operations centrally.",
    cards: [
      { title: "Total Complaints", value: "—", icon: "📋" },
      { title: "Campus Complaints", value: "—", icon: "🏢" },
      { title: "Hostel Complaints", value: "—", icon: "🏠" },
      { title: "Active Users", value: "—", icon: "👥" }
    ],
    actions: [
      "Monitor All Complaints",
      "Manage Users",
      "Manage Departments",
      "View System Analytics"
    ]
  }
};

function Dashboard() {
  const { user } = useAuth();
  const [counts, setCounts] = useState({
    total: 0,
    submitted: 0,
    inProgress: 0,
    resolved: 0
  });
  const [countsLoading, setCountsLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== "STUDENT") {
      setCountsLoading(false);
      return;
    }

    const fetchCounts = async () => {
      try {
        const response = await api.get("/complaints/my");
        setCounts(response.data.counts);
      } catch (error) {
        console.error("Unable to fetch complaint counts:", error);
      } finally {
        setCountsLoading(false);
      }
    };

    fetchCounts();
  }, [user]);

  const config = dashboardConfig[user?.role];

  if (!config) {
    return <h2>Dashboard not available for this account.</h2>;
  }

  const cards =
    user.role === "STUDENT"
      ? [
          {
            title: "My Complaints",
            value: countsLoading ? "..." : counts.total,
            icon: "📋"
          },
          {
            title: "Submitted",
            value: countsLoading ? "..." : counts.submitted,
            icon: "⏳"
          },
          {
            title: "In Progress",
            value: countsLoading ? "..." : counts.inProgress,
            icon: "🔧"
          },
          {
            title: "Resolved",
            value: countsLoading ? "..." : counts.resolved,
            icon: "✅"
          }
        ]
      : config.cards;

  const isHosteller =
    user.role === "STUDENT" && user.studentType === "HOSTELLER";

  return (
    <DashboardLayout title={config.title} subtitle={config.subtitle}>
      <div className="dashboard-stats">
        {cards.map((card) => (
          <div className="stat-card" key={card.title}>
            <div className="stat-icon">{card.icon}</div>
            <p>{card.title}</p>
            <h2>{card.value}</h2>
          </div>
        ))}
      </div>

      <section className="dashboard-section">
        <h2>Quick Actions</h2>

        <div className="action-grid">
          {user.role === "STUDENT" ? (
            <>
              <Link to="/new-complaint" className="action-card">
                <span>Submit New Complaint</span>
                <span>→</span>
              </Link>

              <Link to="/my-complaints" className="action-card">
                <span>View My Complaints</span>
                <span>→</span>
              </Link>
            </>
          ) : (
            config.actions.map((action) => (
              <button className="action-card" key={action} type="button">
                <span>{action}</span>
                <span>→</span>
              </button>
            ))
          )}

          {isHosteller && (
            <div className="hostel-note">
              Your account is registered as a hosteller
              {user.hostelDetails?.hostelWing
                ? ` (${user.hostelDetails.hostelWing === "MENS" ? "Men's Hostel" : "Ladies' Hostel"})`
                : ""}
              . You can submit both campus and hostel complaints.
            </div>
          )}

          {user.role === "STUDENT" && user.studentType === "DAY_SCHOLAR" && (
            <div className="hostel-note">
              Your account is registered as a day scholar. You can submit
              campus complaints.
            </div>
          )}
        </div>
      </section>

      <section className="dashboard-section">
        <h2>Recent Activity</h2>

        <div className="empty-state">
          <div>📂</div>
          <h3>No activity yet</h3>
          <p>
            Your recent complaints and updates will appear here once the
            complaint module is connected.
          </p>
        </div>
      </section>
    </DashboardLayout>
  );
}

export default Dashboard;