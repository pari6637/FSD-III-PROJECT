
import { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
    const { user } = useAuth();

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

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [pendingEvents, setPendingEvents] = useState([]);
    const [myEvents, setMyEvents] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState("");
    const [participants, setParticipants] = useState([]);
    const [participantLoading, setParticipantLoading] = useState(false);

    const fetchMyEvents = async () => {
        try {
            const response = await API.get("/events/my");
            setMyEvents(response.data.events || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your events."
            );
        }
    };

    const fetchPendingEvents = async () => {
        try {
            const response = await API.get("/admin/events/pending");
            setPendingEvents(response.data.events || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load pending events."
            );
        }
    };

    useEffect(() => {
        if (user?.role === "organizer") {
            fetchMyEvents();
        }

        if (user?.role === "admin") {
            fetchPendingEvents();
        }
    }, [user]);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            await API.post("/events", {
                ...form,
                capacity: Number(form.capacity)
            });

            setMessage("Event created successfully! Waiting for admin approval.");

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

            fetchMyEvents();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create event."
            );
        }
    };

    const handleApproval = async (eventId, action) => {
        try {
            await API.patch(`/admin/events/${eventId}/${action}`);
            setPendingEvents((previous) =>
                previous.filter((event) => event._id !== eventId)
            );
            setMessage(
                action === "approve"
                    ? "Event approved successfully!"
                    : "Event rejected successfully!"
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update event."
            );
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
            setError(
                err.response?.data?.message ||
                "Unable to load participants."
            );
        } finally {
            setParticipantLoading(false);
        }
    };

    const markAttendance = async (registrationId) => {
        try {
            await API.patch(
                `/registrations/${registrationId}/attendance`
            );

            setParticipants((previous) =>
                previous.map((participant) =>
                    participant._id === registrationId
                        ? { ...participant, attendance: true }
                        : participant
                )
            );

            setMessage("Attendance marked successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to mark attendance."
            );
        }
    };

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
                    <a href="/" className="dashboard-link">
                        Explore Events
                    </a>
                </div>
            </div>
        );
    }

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
                    <h2>Create a New Event</h2>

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
                                Create Event
                            </button>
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
                                        <p><strong>Date:</strong> {new Date(event.date).toLocaleDateString()}</p>
                                        <p><strong>Venue:</strong> {event.venue}</p>
                                        <p>
                                            <strong>Status:</strong>{" "}
                                            {event.status}
                                        </p>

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
                                    <div
                                        className="participant-card"
                                        key={participant._id}
                                    >
                                        <div>
                                            <h3>{participant.student?.name}</h3>
                                            <p>{participant.student?.email}</p>
                                            <p>
                                                Attendance:{" "}
                                                <strong>
                                                    {participant.attendance
                                                        ? "Present"
                                                        : "Not marked"}
                                                </strong>
                                            </p>
                                        </div>

                                        {participant.attendance ? (
                                            <span className="success-message">
                                                Present
                                            </span>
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

    if (user?.role === "admin") {
        return (
            <div className="dashboard-page">
                <div className="dashboard-header">
                    <h1>Admin Dashboard</h1>
                    <p>Review and manage campus event requests.</p>
                </div>

                {message && <p className="success-message">{message}</p>}
                {error && <p className="error-message">{error}</p>}

                <div className="dashboard-card">
                    <div className="section-heading">
                        <h2>Pending Event Approvals</h2>
                        <button onClick={fetchPendingEvents} className="refresh-btn">
                            Refresh
                        </button>
                    </div>

                    {pendingEvents.length === 0 ? (
                        <p>No pending events.</p>
                    ) : (
                        <div className="events-grid">
                            {pendingEvents.map((event) => (
                                <div className="event-card" key={event._id}>
                                    <div className="event-content">
                                        <h3>{event.title}</h3>
                                        <p>{event.description}</p>
                                        <p><strong>Category:</strong> {event.category}</p>
                                        <p><strong>Date:</strong> {new Date(event.date).toLocaleDateString()}</p>
                                        <p><strong>Venue:</strong> {event.venue}</p>
                                        <p>
                                            <strong>Organizer:</strong>{" "}
                                            {event.organizer?.name}
                                        </p>

                                        <div className="admin-actions">
                                            <button
                                                className="approve-btn"
                                                onClick={() => handleApproval(event._id, "approve")}
                                            >
                                                Approve
                                            </button>
                                            <button
                                                className="reject-btn"
                                                onClick={() => handleApproval(event._id, "reject")}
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
            </div>
        );
    }

    return <div className="dashboard-page"><h2>Dashboard</h2></div>;
};

export default Dashboard;
