import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Logout functionality
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="dashboard-logo">
          <h1>Fixora</h1>
          <span>Hostel Maintenance Management</span>
        </div>

        <div className="dashboard-user">
          <span>
            Welcome, {user?.firstName || "Resident"}!
          </span>

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-content">

        {/* Welcome Section */}
        <section className="welcome-section">
          <h2>Resident Dashboard</h2>
          <p>Manage your maintenance requests easily.</p>
        </section>

        {/* Dashboard Cards */}
        <section className="dashboard-cards">

          <div className="dashboard-card">
            <h3>Total Requests</h3>
            <p className="card-number">0</p>
          </div>

          <div className="dashboard-card">
            <h3>Pending Requests</h3>
            <p className="card-number">0</p>
          </div>

          <div className="dashboard-card">
            <h3>Completed Requests</h3>
            <p className="card-number">0</p>
          </div>

        </section>

        {/* Maintenance Requests Section */}
        <section className="maintenance-section">

          <div className="section-header">
            <h2>My Maintenance Requests</h2>

            <button className="create-request-button">
              + Create Request
            </button>
          </div>

          {/* Empty State */}
          <div className="empty-state">
            <h3>No Maintenance Requests Yet</h3>

            <p>
              You haven't submitted any maintenance requests.
              Create your first request when you need assistance.
            </p>
          </div>

        </section>

      </main>
    </div>
  );
}

export default Dashboard;