
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

const Dashboard = () => {
    const { user } = useAuth();

    // Organizer form
    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "Technical",
        date: "",
        time: "",
        venue: "",
        capacity: "",
        image: ""
    });

    // Organizer messages
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Admin states
    const [pendingEvents, setPendingEvents] = useState([]);
    const [adminMessage, setAdminMessage] = useState("");
    const [adminLoading, setAdminLoading] = useState(false);

    // Handle form input changes
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Create event
    const handleCreateEvent = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        try {
            await API.post("/events", {
                ...form,
                capacity: Number(form.capacity)
            });

            setMessage(
                "Event submitted successfully! Waiting for admin approval."
            );

            setForm({
                title: "",
                description: "",
                category: "Technical",
                date: "",
                time: "",
                venue: "",
                capacity: "",
                image: ""
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create event. Please try again."
            );
        }
    };

    // Fetch pending events for admin
    const fetchPendingEvents = async () => {
        setAdminLoading(true);
        setAdminMessage("");

        try {
            const response = await API.get("/admin/events/pending");

            setPendingEvents(
                response.data.events || response.data
            );

        } catch (err) {
            setAdminMessage(
                err.response?.data?.message ||
                "Unable to load pending events."
            );
        } finally {
            setAdminLoading(false);
        }
    };

    // Approve or reject event
    const handleApproval = async (eventId, action) => {
        setAdminMessage("");

        try {
            await API.patch(
                `/admin/events/${eventId}/${action}`
            );

            setAdminMessage(
                `Event ${action === "approve" ? "approved" : "rejected"} successfully!`
            );

            await fetchPendingEvents();

        } catch (err) {
            setAdminMessage(
                err.response?.data?.message ||
                "Unable to update event status."
            );
        }
    };

    // Load admin events
    useEffect(() => {
        if (user?.role === "admin") {
            fetchPendingEvents();
        }
    }, [user]);

    if (!user) {
        return <p>Please login to continue.</p>;
    }

    return (
        <div className="dashboard-page">

            {/* DASHBOARD HEADER */}

            <div className="dashboard-header">
                <h1>Welcome, {user.name}!</h1>
                <p>
                    You are logged in as a{" "}
                    <strong>{user.role}</strong>.
                </p>
            </div>

            {/* STUDENT DASHBOARD */}

            {user.role === "student" && (
                <div className="dashboard-card">

                    <h2>Student Dashboard</h2>

                    <p>
                        Discover exciting campus events and manage
                        your registrations.
                    </p>

                    <div className="dashboard-actions">
                        <Link to="/">Explore Events</Link>

                        <Link to="/my-events">
                            My Registrations
                        </Link>
                    </div>

                </div>
            )}

            {/* ORGANIZER DASHBOARD */}

            {user.role === "organizer" && (
                <div className="dashboard-card organizer-card">

                    <div className="section-heading">
                        <h2>Create a New Event</h2>

                        <p>
                            Fill in the details below to organize
                            an event at your campus.
                        </p>
                    </div>

                    {message && (
                        <div className="success-message">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <form
                        className="event-form"
                        onSubmit={handleCreateEvent}
                    >

                        {/* EVENT TITLE */}

                        <div className="form-group full-width">
                            <label>Event Title</label>

                            <input
                                type="text"
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="e.g. Annual Tech Fest 2027"
                                required
                            />
                        </div>

                        {/* DESCRIPTION */}

                        <div className="form-group full-width">
                            <label>Event Description</label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Tell students what this event is about..."
                                rows="4"
                                required
                            />
                        </div>

                        {/* CATEGORY */}

                        <div className="form-group">
                            <label>Event Category</label>

                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                            >
                                <option>Technical</option>
                                <option>Cultural</option>
                                <option>Sports</option>
                                <option>Workshop</option>
                                <option>Other</option>
                            </select>
                        </div>

                        {/* CAPACITY */}

                        <div className="form-group">
                            <label>Maximum Participants</label>

                            <input
                                type="number"
                                name="capacity"
                                value={form.capacity}
                                onChange={handleChange}
                                min="1"
                                placeholder="e.g. 200"
                                required
                            />
                        </div>

                        {/* DATE */}

                        <div className="form-group">
                            <label>Event Date</label>

                            <input
                                type="date"
                                name="date"
                                value={form.date}
                                onChange={handleChange}
                                min={new Date().toISOString().split("T")[0]}
                                required
                            />
                        </div>

                        {/* TIME */}

                        <div className="form-group">
                            <label>Event Time</label>

                            <input
                                type="time"
                                name="time"
                                value={form.time}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* VENUE */}

                        <div className="form-group full-width">
                            <label>Event Venue</label>

                            <input
                                type="text"
                                name="venue"
                                value={form.venue}
                                onChange={handleChange}
                                placeholder="e.g. College Auditorium"
                                required
                            />
                        </div>

                        {/* IMAGE */}

                        <div className="form-group full-width">
                            <label>
                                Event Image URL
                                <span className="optional-text">
                                    (Optional)
                                </span>
                            </label>

                            <input
                                type="url"
                                name="image"
                                value={form.image}
                                onChange={handleChange}
                                placeholder="Paste an image URL"
                            />
                        </div>

                        {/* SUBMIT */}

                        <div className="form-actions full-width">

                            <button type="submit">
                                Submit Event for Approval
                            </button>

                            <p>
                                Your event will be visible to students
                                after admin approval.
                            </p>

                        </div>

                    </form>

                </div>
            )}

            {/* ADMIN DASHBOARD */}

            {user.role === "admin" && (
                <div className="dashboard-card">

                    <h2>Admin Dashboard</h2>

                    <p>
                        Review and manage submitted college events.
                    </p>

                    {adminMessage && (
                        <div className="admin-message">
                            {adminMessage}
                        </div>
                    )}

                    <div className="admin-section-heading">
                        <h3>Pending Event Requests</h3>

                        <button
                            className="refresh-btn"
                            onClick={fetchPendingEvents}
                            disabled={adminLoading}
                        >
                            {adminLoading ? "Refreshing..." : "Refresh"}
                        </button>
                    </div>

                    {adminLoading ? (
                        <p>Loading pending events...</p>
                    ) : pendingEvents.length === 0 ? (
                        <p>No pending events available.</p>
                    ) : (

                        <div className="events-grid">

                            {pendingEvents.map((event) => (
                                <div
                                    className="event-card"
                                    key={event._id}
                                >

                                    <div className="event-content">

                                        <span className="event-category">
                                            {event.category}
                                        </span>

                                        <h3>{event.title}</h3>

                                        <p>{event.description}</p>

                                        <p>
                                            <strong>Date:</strong>{" "}
                                            {new Date(
                                                event.date
                                            ).toLocaleDateString()}
                                        </p>

                                        <p>
                                            <strong>Time:</strong>{" "}
                                            {event.time}
                                        </p>

                                        <p>
                                            <strong>Venue:</strong>{" "}
                                            {event.venue}
                                        </p>

                                        <p>
                                            <strong>Capacity:</strong>{" "}
                                            {event.capacity}
                                        </p>

                                        <div className="admin-actions">

                                            <button
                                                className="approve-btn"
                                                onClick={() =>
                                                    handleApproval(
                                                        event._id,
                                                        "approve"
                                                    )
                                                }
                                            >
                                                Approve
                                            </button>

                                            <button
                                                className="reject-btn"
                                                onClick={() =>
                                                    handleApproval(
                                                        event._id,
                                                        "reject"
                                                    )
                                                }
                                            >
                                                Reject
                                            </button>

                                        </div>

                                    </div>

                                </div>
                            ))}

                        </div>
                    )}

                </div>
            )}

        </div>
    );
};

export default Dashboard;
