
import { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
    title: "",
    description: "",
    category: "Technical",
    date: "",
    time: "",
    venue: "",
    capacity: "",
    image: ""
};

const Dashboard = () => {
    const { user } = useAuth();

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [pendingEvents, setPendingEvents] = useState([]);
    const [myEvents, setMyEvents] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState("");
    const [participants, setParticipants] = useState([]);
    const [participantLoading, setParticipantLoading] = useState(false);

    const [allEvents, setAllEvents] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [adminLoading, setAdminLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("overview");

    const fetchMyEvents = async () => {
        try {
            const response = await API.get("/events/my");
            setMyEvents(response.data.events || []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load events.");
        }
    };

    const fetchPendingEvents = async () => {
        try {
            const response = await API.get("/admin/events/pending");
            setPendingEvents(response.data.events || []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load pending events.");
        }
    };

    const fetchAdminData = async () => {
        setAdminLoading(true);
        setError("");

        try {
            const [eventsResponse, usersResponse, pendingResponse] =
                await Promise.all([
                    API.get("/admin/events"),
                    API.get("/admin/users"),
                    API.get("/admin/events/pending")
                ]);

            setAllEvents(eventsResponse.data.events || []);
            setAllUsers(usersResponse.data.users || []);
            setPendingEvents(pendingResponse.data.events || []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load admin data.");
        } finally {
            setAdminLoading(false);
        }
    };

    useEffect(() => {
        if (user?.role === "organizer") fetchMyEvents();
        if (user?.role === "admin") fetchAdminData();
    }, [user]);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Create or update event
    const handleCreateEvent = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            const eventData = {
                ...form,
                capacity: Number(form.capacity)
            };

            if (editingId) {
                await API.put(`/events/${editingId}`, eventData);
                setMessage("Event updated successfully!");
            } else {
                await API.post("/events", eventData);
                setMessage("Event created successfully! Waiting for admin approval.");
            }

            setForm(emptyForm);
            setEditingId(null);
            await fetchMyEvents();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to save event.");
        }
    };

    // Load event details into the form
    const handleEditEvent = (event) => {
        setEditingId(event._id);

        setForm({
            title: event.title || "",
            description: event.description || "",
            category: event.category || "Technical",
            date: event.date ? new Date(event.date).toISOString().split("T")[0] : "",
            time: event.time || "",
            venue: event.venue || "",
            capacity: event.capacity || "",
            image: event.image || ""
        });

        setMessage("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Delete event
    const handleDeleteEvent = async (eventId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this event? This action cannot be undone."
        );

        if (!confirmed) return;

        setMessage("");
        setError("");

        try {
            await API.delete(`/events/${eventId}`);

            setMyEvents((previous) =>
                previous.filter((event) => event._id !== eventId)
            );

            if (selectedEvent === eventId) {
                setSelectedEvent("");
                setParticipants([]);
            }

            if (editingId === eventId) {
                setEditingId(null);
                setForm(emptyForm);
            }

            setMessage("Event deleted successfully!");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete event.");
        }
    };

    const cancelEditing = () => {
        setEditingId(null);
        setForm(emptyForm);
        setMessage("");
        setError("");
    };

    const handleApproval = async (eventId, action) => {
        setMessage("");
        setError("");

        try {
            await API.patch(`/admin/events/${eventId}/${action}`);

            setMessage(
                action === "approve"
                    ? "Event approved successfully!"
                    : "Event rejected successfully!"
            );

            await fetchAdminData();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update event.");
        }
    };

    const fetchParticipants = async (eventId) => {
        setSelectedEvent(eventId);
        setParticipantLoading(true);
        setParticipants([]);
        setError("");

        try {
            const response = await API.get(
                `/registrations/event/${eventId}/participants`
            );

            setParticipants(response.data.registrations || []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load participants.");
        } finally {
            setParticipantLoading(false);
        }
    };

    const markAttendance = async (registrationId) => {
        try {
            await API.patch(`/registrations/${registrationId}/attendance`);

            setParticipants((previous) =>
                previous.map((participant) =>
                    participant._id === registrationId
                        ? { ...participant, attendance: true }
                        : participant
                )
            );

            setMessage("Attendance marked successfully!");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to mark attendance.");
        }
    };

    // STUDENT DASHBOARD
    if (user?.role === "student") {
        return (
            <div className="dashboard-page">
                <div className="dashboard-header">
                    <h1>Welcome, {user.name}!</h1>
                    <p>Explore events and manage your registrations.</p>
                </div>

                <div className="dashboard-card">
                    <h2>Your Student Dashboard</h2>
                    <p>Discover campus events and register for the ones you like.</p>
                    <a href="/" className="dashboard-link">Explore Events</a>
                </div>
            </div>
        );
    }

    // ORGANIZER DASHBOARD
    if (user?.role === "organizer") {
        return (
            <div className="dashboard-page">
                <div className="dashboard-header">
                    <h1>Organizer Dashboard</h1>
                    <p>Welcome, {user.name}. Manage your campus events.</p>
                </div>

                {message && <p className="success-message">{message}</p>}
                {error && <p className="error-message">{error}</p>}

                <div className="dashboard-card">
                    <h2>{editingId ? "Edit Event" : "Create a New Event"}</h2>

                    <form className="event-form" onSubmit={handleCreateEvent}>
                        <div className="form-group full-width">
                            <label>Event Title</label>
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="Enter event title"
                                required
                            />
                        </div>

                        <div className="form-group full-width">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Describe your event"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Category</label>
                            <select name="category" value={form.category} onChange={handleChange}>
                                <option>Technical</option>
                                <option>Cultural</option>
                                <option>Sports</option>
                                <option>Workshop</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Date</label>
                            <input
                                type="date"
                                name="date"
                                value={form.date}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Time</label>
                            <input
                                type="time"
                                name="time"
                                value={form.time}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Capacity</label>
                            <input
                                type="number"
                                name="capacity"
                                value={form.capacity}
                                onChange={handleChange}
                                min="1"
                                placeholder="Number of seats"
                                required
                            />
                        </div>

                        <div className="form-group full-width">
                            <label>Venue</label>
                            <input
                                name="venue"
                                value={form.venue}
                                onChange={handleChange}
                                placeholder="Enter event venue"
                                required
                            />
                        </div>

                        <div className="form-group full-width">
                            <label>Event Image URL (Optional)</label>
                            <input
                                name="image"
                                value={form.image}
                                onChange={handleChange}
                                placeholder="Paste image URL"
                            />
                        </div>

                        <div className="form-actions full-width">
                            <button type="submit" className="register-btn">
                                {editingId ? "Save Changes" : "Create Event"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="refresh-btn"
                                    onClick={cancelEditing}
                                >
                                    Cancel Editing
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="dashboard-card">
                    <div className="section-heading">
                        <h2>My Events</h2>
                        <button onClick={fetchMyEvents} className="refresh-btn">
                            Refresh
                        </button>
                    </div>

                    {myEvents.length === 0 ? (
                        <p>You haven't created any events yet.</p>
                    ) : (
                        <div className="events-grid">
                            {myEvents.map((event) => (
                                <div className="event-card" key={event._id}>
                                    <div className="event-content">
                                        <h3>{event.title}</h3>
                                        <p>{event.description}</p>
                                        <p>
                                            <strong>Date:</strong>{" "}
                                            {new Date(event.date).toLocaleDateString()}
                                        </p>
                                        <p><strong>Venue:</strong> {event.venue}</p>
                                        <p><strong>Capacity:</strong> {event.capacity}</p>
                                        <p><strong>Status:</strong> {event.status}</p>

                                        <div className="admin-actions">
                                            <button
                                                className="refresh-btn"
                                                onClick={() => handleEditEvent(event)}
                                            >
                                                Edit Event
                                            </button>

                                            <button
                                                className="reject-btn"
                                                onClick={() => handleDeleteEvent(event._id)}
                                            >
                                                Delete Event
                                            </button>
                                        </div>

                                        {event.status === "approved" && (
                                            <button
                                                className="register-btn"
                                                onClick={() => fetchParticipants(event._id)}
                                            >
                                                View Participants
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {selectedEvent && (
                    <div className="dashboard-card">
                        <div className="section-heading">
                            <h2>Registered Participants</h2>
                            <button
                                className="refresh-btn"
                                onClick={() => fetchParticipants(selectedEvent)}
                            >
                                Refresh
                            </button>
                        </div>

                        {participantLoading ? (
                            <p>Loading participants...</p>
                        ) : participants.length === 0 ? (
                            <p>No participants have registered for this event yet.</p>
                        ) : (
                            <div className="participants-list">
                                {participants.map((participant) => (
                                    <div className="participant-card" key={participant._id}>
                                        <div>
                                            <h3>{participant.student?.name}</h3>
                                            <p>{participant.student?.email}</p>
                                            <p>
                                                Attendance:{" "}
                                                <strong>
                                                    {participant.attendance ? "Present" : "Not marked"}
                                                </strong>
                                            </p>
                                        </div>

                                        {participant.attendance ? (
                                            <span className="success-message">Present</span>
                                        ) : (
                                            <button
                                                className="approve-btn"
                                                onClick={() => markAttendance(participant._id)}
                                            >
                                                Mark Present
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    }

    // ADMIN DASHBOARD
    if (user?.role === "admin") {
        const approvedCount = allEvents.filter(
            (event) => event.status === "approved"
        ).length;

        const rejectedCount = allEvents.filter(
            (event) => event.status === "rejected"
        ).length;

        const studentCount = allUsers.filter(
            (person) => person.role === "student"
        ).length;

        const organizerCount = allUsers.filter(
            (person) => person.role === "organizer"
        ).length;

        return (
            <div className="dashboard-page admin-dashboard">
                <div className="dashboard-header">
                    <h1>Admin Dashboard</h1>
                    <p>Welcome, {user.name}. Manage your EventSphere platform.</p>
                </div>

                {message && <p className="success-message">{message}</p>}
                {error && <p className="error-message">{error}</p>}

                <div className="admin-tabs">
                    <button className={activeTab === "overview" ? "active" : ""}
                        onClick={() => setActiveTab("overview")}>Overview</button>

                    <button className={activeTab === "events" ? "active" : ""}
                        onClick={() => setActiveTab("events")}>All Events</button>

                    <button className={activeTab === "pending" ? "active" : ""}
                        onClick={() => setActiveTab("pending")}>Pending Approvals</button>

                    <button className={activeTab === "users" ? "active" : ""}
                        onClick={() => setActiveTab("users")}>Manage Users</button>

                    <button className="refresh-btn" onClick={fetchAdminData}>
                        Refresh Data
                    </button>
                </div>

                {adminLoading ? (
                    <div className="dashboard-card">
                        <p>Loading admin dashboard...</p>
                    </div>
                ) : (
                    <>
                        {activeTab === "overview" && (
                            <>
                                <div className="admin-stats-grid">
                                    <div className="admin-stat-card">
                                        <span>Total Users</span>
                                        <h2>{allUsers.length}</h2>
                                        <p>Registered accounts</p>
                                    </div>

                                    <div className="admin-stat-card">
                                        <span>Total Events</span>
                                        <h2>{allEvents.length}</h2>
                                        <p>Events created</p>
                                    </div>

                                    <div className="admin-stat-card">
                                        <span>Approved Events</span>
                                        <h2>{approvedCount}</h2>
                                        <p>Published events</p>
                                    </div>

                                    <div className="admin-stat-card">
                                        <span>Pending Events</span>
                                        <h2>{pendingEvents.length}</h2>
                                        <p>Awaiting approval</p>
                                    </div>

                                    <div className="admin-stat-card">
                                        <span>Rejected Events</span>
                                        <h2>{rejectedCount}</h2>
                                        <p>Rejected requests</p>
                                    </div>

                                    <div className="admin-stat-card">
                                        <span>Students</span>
                                        <h2>{studentCount}</h2>
                                        <p>Student accounts</p>
                                    </div>

                                    <div className="admin-stat-card">
                                        <span>Organizers</span>
                                        <h2>{organizerCount}</h2>
                                        <p>Organizer accounts</p>
                                    </div>
                                </div>

                                <div className="dashboard-card">
                                    <h2>Welcome to EventSphere Administration</h2>
                                    <p>
                                        Monitor platform activity, review event requests
                                        and manage registered users from one place.
                                    </p>
                                </div>
                            </>
                        )}

                        {activeTab === "events" && (
                            <div className="dashboard-card">
                                <h2>All Events ({allEvents.length})</h2>

                                {allEvents.length === 0 ? (
                                    <p>No events found.</p>
                                ) : (
                                    <div className="events-grid">
                                        {allEvents.map((event) => (
                                            <div className="event-card" key={event._id}>
                                                <div className="event-content">
                                                    <h3>{event.title}</h3>
                                                    <p>{event.description}</p>
                                                    <p><strong>Category:</strong> {event.category}</p>
                                                    <p><strong>Date:</strong> {new Date(event.date).toLocaleDateString()}</p>
                                                    <p><strong>Venue:</strong> {event.venue}</p>
                                                    <p><strong>Organizer:</strong> {event.organizer?.name || "Unknown"}</p>
                                                    <p><strong>Status:</strong> {event.status}</p>

                                                    {event.status === "pending" && (
                                                        <div className="admin-actions">
                                                            <button className="approve-btn"
                                                                onClick={() => handleApproval(event._id, "approve")}>
                                                                Approve
                                                            </button>
                                                            <button className="reject-btn"
                                                                onClick={() => handleApproval(event._id, "reject")}>
                                                                Reject
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === "pending" && (
                            <div className="dashboard-card">
                                <h2>Pending Event Approvals ({pendingEvents.length})</h2>

                                {pendingEvents.length === 0 ? (
                                    <p>No pending events.</p>
                                ) : (
                                    <div className="events-grid">
                                        {pendingEvents.map((event) => (
                                            <div className="event-card" key={event._id}>
                                                <div className="event-content">
                                                    <h3>{event.title}</h3>
                                                    <p>{event.description}</p>
                                                    <p><strong>Organizer:</strong> {event.organizer?.name || "Unknown"}</p>
                                                    <p><strong>Date:</strong> {new Date(event.date).toLocaleDateString()}</p>
                                                    <p><strong>Venue:</strong> {event.venue}</p>

                                                    <div className="admin-actions">
                                                        <button className="approve-btn"
                                                            onClick={() => handleApproval(event._id, "approve")}>
                                                            Approve
                                                        </button>
                                                        <button className="reject-btn"
                                                            onClick={() => handleApproval(event._id, "reject")}>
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

                        {activeTab === "users" && (
                            <div className="dashboard-card">
                                <h2>Registered Users ({allUsers.length})</h2>

                                {allUsers.length === 0 ? (
                                    <p>No users found.</p>
                                ) : (
                                    <div className="users-table-wrapper">
                                        <table className="users-table">
                                            <thead>
                                                <tr>
                                                    <th>Name</th>
                                                    <th>Email</th>
                                                    <th>Role</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {allUsers.map((person) => (
                                                    <tr key={person._id}>
                                                        <td>{person.name}</td>
                                                        <td>{person.email}</td>
                                                        <td>
                                                            <span className={`role-badge ${person.role}`}>
                                                                {person.role}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        );
    }

    return <div className="dashboard-page"><h2>Dashboard</h2></div>;
};

export default Dashboard;
