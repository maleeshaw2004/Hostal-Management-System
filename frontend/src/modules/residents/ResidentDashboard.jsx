import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";
import "./ResidentDashboard.css";

function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleString();
}

function getStatusClass(status) {
    const normalized = (status || "").toUpperCase();
    if (normalized === "COMPLETED" || normalized === "RESOLVED" || normalized === "DONE") {
        return "status-badge status-completed";
    }
    if (normalized === "IN_PROGRESS" || normalized === "IN PROGRESS" || normalized === "ASSIGNED") {
        return "status-badge status-in-progress";
    }
    return "status-badge status-pending";
}

function ResidentDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchTickets = async () => {
            try {
                setLoading(true);
                setError("");
                const response = await api.get("/resident/tickets");
                if (isMounted) {
                    setTickets(Array.isArray(response.data) ? response.data : []);
                }
            } catch (err) {
                if (isMounted) {
                    setError("Failed to load maintenance requests.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchTickets();

        return () => {
            isMounted = false;
        };
    }, []);

    const totalCount = tickets.length;
    const pendingCount = tickets.filter(
        (ticket) => (ticket.status || "").toUpperCase() === "PENDING"
    ).length;
    const completedCount = tickets.filter((ticket) => {
        const status = (ticket.status || "").toUpperCase();
        return status === "COMPLETED" || status === "RESOLVED" || status === "DONE";
    }).length;

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <div className="dashboard-logo">
                    <h1>Fixora</h1>
                    <span>Hostel Maintenance Management</span>
                </div>

                <div className="dashboard-user">
                    <span>Welcome, {user?.firstName || "Resident"}!</span>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </header>

            <main className="dashboard-content">
                <section className="welcome-section">
                    <h2>Resident Dashboard</h2>
                    <p>Manage your maintenance requests easily.</p>
                </section>

                <section className="dashboard-cards">
                    <div className="dashboard-card">
                        <h3>Total Requests</h3>
                        <p className="card-number">{totalCount}</p>
                    </div>
                    <div className="dashboard-card">
                        <h3>Pending Requests</h3>
                        <p className="card-number">{pendingCount}</p>
                    </div>
                    <div className="dashboard-card">
                        <h3>Completed Requests</h3>
                        <p className="card-number">{completedCount}</p>
                    </div>
                </section>

                <section className="maintenance-section">
                    <div className="section-header">
                        <h2>My Maintenance Requests</h2>
                        <button className="create-request-button" type="button" onClick={() => navigate("/resident/tickets/new")}>
                            + Create Ticket
                        </button>
                    </div>

                    {loading ? (
                        <div className="empty-state">
                            <p>Loading your maintenance requests...</p>
                        </div>
                    ) : error ? (
                        <div className="resident-error">{error}</div>
                    ) : tickets.length === 0 ? (
                        <div className="empty-state">
                            <h3>No Maintenance Requests Yet</h3>
                            <p>
                                You haven&apos;t submitted any maintenance requests. Create your first
                                request when you need assistance.
                            </p>
                        </div>
                    ) : (
                        <div className="ticket-list">
                            {tickets.map((ticket) => (
                                <article className="ticket-card" key={ticket.ticketId}>
                                    <div className="ticket-card-header">
                                        <div>
                                            <span className="ticket-id">#{ticket.ticketId}</span>
                                            <h3 className="ticket-title">{ticket.title}</h3>
                                        </div>
                                        <span className={getStatusClass(ticket.status)}>
                                            {ticket.status || "PENDING"}
                                        </span>
                                    </div>
                                    <div className="ticket-meta">
                                        <span><strong>Category:</strong> {ticket.category}</span>
                                        <span>
                                            <strong>Location:</strong> {ticket.building}, {ticket.floor}, Room {ticket.unitNumber}
                                        </span>
                                        {ticket.createdAt && (
                                            <span><strong>Submitted:</strong> {formatDate(ticket.createdAt)}</span>
                                        )}
                                    </div>
                                    {ticket.description && (
                                        <p className="ticket-description">{ticket.description}</p>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default ResidentDashboard;
