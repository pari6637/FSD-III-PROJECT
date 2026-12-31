
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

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

    if (!user) {
        return <p>Please login to continue.</p>;
    }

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
                "Unable to create event."
            );
        }
    };

    return (
        <div className="dashboard-page">
            <div className="dashboard-header">
                <h1>Welcome, {user.name}!</h1>
                <p>You are logged in as a <strong>{user.role}</strong>.</p>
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
                    <h2>Create a New Event</h2>
                    <p>
                        Submit your event details for admin approval.
                    </p>

                    {message && <p className="success-message">{message}</p>}
                    {error && <p className="error-message">{error}</p>}

                    <form onSubmit={handleCreateEvent}>
                        <label>Event Title</label>
                        <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Enter event title"
                            required
                        />

                        <label>Description</label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Describe your event"
                            required
                        />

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

                        <label>Date</label>
                        <input
                            type="date"
                            name="date"
                            value={form.date}
                            onChange={handleChange}
                            min={new Date().toISOString().split("T")[0]}
                            required
                        />

                        <label>Time</label>
                        <input
                            type="time"
                            name="time"
                            value={form.time}
                            onChange={handleChange}
                            required
                        />

                        <label>Venue</label>
                        <input
                            name="venue"
                            value={form.venue}
                            onChange={handleChange}
                            placeholder="Enter venue"
                            required
                        />

                        <label>Maximum Participants</label>
                        <input
                            type="number"
                            name="capacity"
                            value={form.capacity}
                            onChange={handleChange}
                            min="1"
                            placeholder="Enter capacity"
                            required
                        />

                        <label>Event Image URL (Optional)</label>
                        <input
                            name="image"
                            value={form.image}
                            onChange={handleChange}
                            placeholder="Paste image URL"
                        />

                        <button type="submit">
                            Submit Event for Approval
                        </button>
                    </form>
                </div>
            )}

            {user.role === "admin" && (
                <div className="dashboard-card">
                    <h2>Admin Dashboard</h2>
                    <p>
                        Manage users, review event requests and
                        monitor EventSphere.
                    </p>
                    <p>Event approval functionality is coming next.</p>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
