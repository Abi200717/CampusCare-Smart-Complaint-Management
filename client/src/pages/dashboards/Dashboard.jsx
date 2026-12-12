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
    ]
  },
  CAMPUS_STAFF: {
    title: "Campus Staff Dashboard",
    subtitle: "Manage your assigned campus maintenance tasks.",
    cards: [
      { title: "Assigned Tasks", value: "—", icon: "📋" },
      { title: "Assigned", value: "—", icon: "📥" },
      { title: "In Progress", value: "—", icon: "🔧" },
      { title: "Awaiting Confirmation", value: "—", icon: "✅" }
    ]
  },
  HOSTEL_STAFF: {
    title: "Hostel Staff Dashboard",
    subtitle: "Manage your assigned hostel maintenance tasks.",
    cards: [
      { title: "Assigned Tasks", value: "—", icon: "📋" },
      { title: "Assigned", value: "—", icon: "📥" },
      { title: "In Progress", value: "—", icon: "🔧" },
      { title: "Awaiting Confirmation", value: "—", icon: "✅" }
    ]
  },
  SUPER_ADMIN: {
    title: "Super Admin Dashboard",
    subtitle: "Monitor campus and hostel operations centrally.",
    cards: [
      { title: "Total Complaints", value: "—", icon: "📋" },
      { title: "Submitted", value: "—", icon: "📌" },
      { title: "In Progress", value: "—", icon: "🔧" },
      { title: "Resolved", value: "—", icon: "✅" }
    ]
  }
};

function Dashboard() {
  const { user } = useAuth();
  const [counts, setCounts] = useState({
    total: 0,
    submitted: 0,
    assigned: 0,
    inProgress: 0,
    awaitingConfirmation: 0,
    resolved: 0
  });
  const [countsLoading, setCountsLoading] = useState(true);

  useEffect(() => {
    if (!user?.role) {
      setCountsLoading(false);
      return;
    }

    const fetchCounts = async () => {
      try {
        if (user.role === "STUDENT") {
          const response = await api.get("/complaints/my");
          setCounts((prev) => ({ ...prev, ...response.data.counts }));
        } else if (
          ["CAMPUS_ADMIN", "HOSTEL_ADMIN", "SUPER_ADMIN"].includes(user.role)
        ) {
          const response = await api.get("/admin/complaints");
          setCounts((prev) => ({ ...prev, ...response.data.counts }));
        } else if (["CAMPUS_STAFF", "HOSTEL_STAFF"].includes(user.role)) {
          const response = await api.get("/staff/complaints");
          setCounts((prev) => ({ ...prev, ...response.data.counts }));
        }
      } catch (error) {
        console.error("Unable to fetch dashboard counts:", error);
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

  const getCards = () => {
    if (user.role === "STUDENT") {
      return [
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
      ];
    }

    if (["CAMPUS_ADMIN", "HOSTEL_ADMIN", "SUPER_ADMIN"].includes(user.role)) {
      return [
        {
          title:
            user.role === "HOSTEL_ADMIN"
              ? "Hostel Complaints"
              : "Total Complaints",
          value: countsLoading ? "..." : counts.total,
          icon: user.role === "HOSTEL_ADMIN" ? "🏠" : "📋"
        },
        {
          title: "Unassigned",
          value: countsLoading ? "..." : counts.submitted,
          icon: "📌"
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
      ];
    }

    if (["CAMPUS_STAFF", "HOSTEL_STAFF"].includes(user.role)) {
      return [
        {
          title: "Assigned Tasks",
          value: countsLoading ? "..." : counts.total,
          icon: "📋"
        },
        {
          title: "Assigned",
          value: countsLoading ? "..." : counts.assigned,
          icon: "📥"
        },
        {
          title: "In Progress",
          value: countsLoading ? "..." : counts.inProgress,
          icon: "🔧"
        },
        {
          title: "Awaiting Confirmation",
          value: countsLoading ? "..." : counts.awaitingConfirmation,
          icon: "✅"
        }
      ];
    }

    return config.cards;
  };

  const cards = getCards();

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
          {user.role === "STUDENT" && (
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
          )}

          {["CAMPUS_ADMIN", "HOSTEL_ADMIN"].includes(user.role) && (
            <>
              <Link to="/admin/complaints" className="action-card">
                <span>Manage Complaints</span>
                <span>→</span>
              </Link>

              <Link to="/admin/accounts" className="action-card">
                <span>Manage Staff Accounts</span>
                <span>→</span>
              </Link>
            </>
          )}

          {user.role === "SUPER_ADMIN" && (
            <>
              <Link to="/super-admin/monitoring" className="action-card">
                <span>Central Monitoring</span>
                <span>→</span>
              </Link>

              <Link to="/admin/complaints" className="action-card">
                <span>Manage Complaints</span>
                <span>→</span>
              </Link>

              <Link to="/admin/accounts" className="action-card">
                <span>Manage Accounts</span>
                <span>→</span>
              </Link>
            </>
          )}

          {["CAMPUS_STAFF", "HOSTEL_STAFF"].includes(user.role) && (
            <Link to="/staff/dashboard" className="action-card">
              <span>My Assigned Tasks</span>
              <span>→</span>
            </Link>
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