
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
    const { user } = useAuth();

    if (!user) {
        return <p>Please login to continue.</p>;
    }

    return (
        <div className="dashboard-page">
            <div className="dashboard-header">
                <h1>Welcome, {user.name}!</h1>
                <p>
                    You are logged in as a{" "}
                    <strong>{user.role}</strong>.
                </p>
            </div>

            {user.role === "student" && (
                <div className="dashboard-card">
                    <h2>Student Dashboard</h2>
                    <p>
                        Discover exciting campus events and manage
                        your registrations.
                    </p>

                    <Link to="/">Explore Events</Link>
                    <Link to="/my-events">My Registrations</Link>
                </div>
            )}

            {user.role === "organizer" && (
                <div className="dashboard-card">
                    <h2>Organizer Dashboard</h2>
                    <p>
                        Create events, manage participants and
                        track attendance.
                    </p>

                    <button
                        onClick={() =>
                            document.getElementById("create-event")
                                ?.scrollIntoView({ behavior: "smooth" })
                        }
                    >
                        Create an Event
                    </button>

                    <Link to="/">View Approved Events</Link>
                </div>
            )}

            {user.role === "admin" && (
                <div className="dashboard-card">
                    <h2>Admin Dashboard</h2>
                    <p>
                        Manage users, review event requests and
                        monitor EventSphere.
                    </p>

                    <button
                        onClick={() =>
                            document.getElementById("admin-events")
                                ?.scrollIntoView({ behavior: "smooth" })
                        }
                    >
                        Manage Events
                    </button>
                </div>
            )}

            {user.role === "organizer" && (
                <section id="create-event">
                    <h2>Event Management</h2>
                    <p>
                        Your event creation form will appear here.
                    </p>
                </section>
            )}

            {user.role === "admin" && (
                <section id="admin-events">
                    <h2>Event Approvals</h2>
                    <p>
                        Your event approval panel will appear here.
                    </p>
                </section>
            )}
        </div>
    );
};

export default Dashboard;
