
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import EventCard from "../components/EventCard";

const Home = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");

    const { user } = useAuth();
    const navigate = useNavigate();

    // Fetch approved events
    const fetchEvents = async () => {
        try {
            const response = await API.get("/events");
            setEvents(response.data.events || response.data);
        } catch (error) {
            setMessage("Unable to load events. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    // Register for an event
    const handleRegister = async (eventId) => {
        if (!user) {
            navigate("/login");
            return;
        }

        try {
            const response = await API.post("/registrations", {
                eventId
            });

            alert(response.data.message);
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Registration failed."
            );
        }
    };

    // Search events
    const filteredEvents = events.filter((event) =>
        `${event.title} ${event.category} ${event.venue}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="home-page">
            <section className="hero">
                <h1>Discover Events at Your Campus</h1>

                <p>
                    Explore exciting events, connect with people
                    and make unforgettable college memories.
                </p>

                <input
                    type="text"
                    placeholder="Search events by name, category or venue..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </section>

            <section className="events-section">
                <h2>Upcoming Events</h2>

                {loading ? (
                    <p>Loading events...</p>
                ) : message ? (
                    <p>{message}</p>
                ) : filteredEvents.length === 0 ? (
                    <p>No events found.</p>
                ) : (
                    <div className="events-grid">
                        {filteredEvents.map((event) => (
                            <EventCard
                                key={event._id}
                                event={event}
                                user={user}
                                onRegister={handleRegister}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Home;
