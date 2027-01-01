
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    CalendarDays,
    Clock,
    MapPin,
    Users,
    ArrowRight,
    Sparkles,
    RefreshCw,
    X
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const categories = [
    "All",
    "Technical",
    "Cultural",
    "Sports",
    "Workshop",
    "Other"
];

const Home = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [registeringId, setRegisteringId] = useState(null);

    const { user } = useAuth();
    const navigate = useNavigate();

    const fetchEvents = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await API.get("/events");

            const eventData = response.data.events || response.data;

            setEvents(Array.isArray(eventData) ? eventData : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load events. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const handleRegister = async (eventId) => {
        if (!user) {
            navigate("/login");
            return;
        }

        if (user.role !== "student") {
            setMessage("Only student accounts can register for events.");
            return;
        }

        setRegisteringId(eventId);
        setMessage("");
        setError("");

        try {
            const response = await API.post("/registrations", { eventId });

            setMessage(
                response.data.message ||
                "You have registered successfully!"
            );
        } catch (err) {
            setError(
                err.response?.data?.message || "Registration failed."
            );
        } finally {
            setRegisteringId(null);
        }
    };

    // SMART SEARCH AND FILTERING
    const filteredEvents = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const normalize = (value) =>
            String(value ?? "")
                .toLowerCase()
                .trim()
                .replace(/\s+/g, " ");

        const searchWords = normalize(search)
            .split(" ")
            .filter(Boolean);

        return events
            .filter((event) => {
                const eventDate = new Date(event.date);

                const isUpcoming =
                    !Number.isNaN(eventDate.getTime()) &&
                    eventDate >= today;

                const eventText = normalize([
                    event.title,
                    event.category,
                    event.venue,
                    event.description,
                    event.time,
                    event.location,
                    event.date,
                    event.organizer?.name
                ].join(" "));

                const matchesSearch = searchWords.every((word) =>
                    eventText.includes(word)
                );

                const matchesCategory =
                    category === "All" ||
                    normalize(event.category) === normalize(category);

                return isUpcoming && matchesSearch && matchesCategory;
            })
            .sort((a, b) => new Date(a.date) - new Date(b.date));
    }, [events, search, category]);

    return (
        <div className="modern-home">

            {/* HERO SECTION */}
            <section className="modern-hero">
                <div className="hero-glow hero-glow-one"></div>
                <div className="hero-glow hero-glow-two"></div>

                <div className="modern-hero-content">

                    <div className="hero-tag">
                        <Sparkles size={15} />
                        YOUR CAMPUS. YOUR EXPERIENCES.
                    </div>

                    <h1>
                        Discover Events.
                        <br />
                        <span>Make Memories.</span>
                    </h1>

                    <p>
                        From exciting tech fests to cultural celebrations,
                        find the events that bring your campus to life.
                    </p>

                    <div className="modern-search">
                        <Search size={21} />

                        <input
                            type="text"
                            placeholder="Search events, categories or venues..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Clear search"
                            >
                                <X size={18} />
                            </button>
                        )}
                    </div>

                    <div className="hero-bottom-text">
                        <span>
                            <span className="hero-dot"></span>
                            Explore campus life
                        </span>
                        <span>Discover something exciting today</span>
                    </div>
                </div>

                <div className="hero-decoration">

                    <div className="decoration-card decoration-card-one">
                        <CalendarDays size={24} />
                        <span>New experiences</span>
                    </div>

                    <div className="decoration-card decoration-card-two">
                        <Users size={24} />
                        <span>Meet your community</span>
                    </div>

                    <div className="decoration-circle">
                        <Sparkles size={42} />
                    </div>
                </div>
            </section>

            {/* EVENTS SECTION */}
            <section className="modern-events-section">

                <div className="modern-section-heading">
                    <div>
                        <span className="section-eyebrow">
                            WHAT'S HAPPENING
                        </span>

                        <h2>
                            Explore Events<span>.</span>
                        </h2>

                        <p>
                            Find your next favourite campus experience.
                        </p>
                    </div>

                    <button
                        className="modern-refresh-btn"
                        onClick={fetchEvents}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {/* CATEGORY FILTERS */}
                <div className="category-filters">
                    {categories.map((item) => (
                        <button
                            key={item}
                            className={
                                category === item
                                    ? "category-filter active"
                                    : "category-filter"
                            }
                            onClick={() => setCategory(item)}
                        >
                            {item}
                        </button>
                    ))}
                </div>

                {/* FEEDBACK */}
                {message && (
                    <div className="modern-feedback success-feedback">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="modern-feedback error-feedback">
                        {error}
                    </div>
                )}

                {/* RESULTS COUNT */}
                {!loading && !error && (
                    <div className="event-results-count">
                        Showing <strong>{filteredEvents.length}</strong>
                        {filteredEvents.length === 1 ? " event" : " events"}
                    </div>
                )}

                {/* LOADING */}
                {loading ? (
                    <div className="modern-empty-state">
                        <div className="loading-spinner"></div>
                        <h3>Finding exciting events...</h3>
                        <p>Just a moment while we load your campus events.</p>
                    </div>
                ) : error && events.length === 0 ? (
                    <div className="modern-empty-state">
                        <h3>Something went wrong</h3>
                        <p>{error}</p>

                        <button
                            className="modern-primary-btn"
                            onClick={fetchEvents}
                        >
                            Try Again <ArrowRight size={17} />
                        </button>
                    </div>
                ) : filteredEvents.length === 0 ? (
                    <div className="modern-empty-state">

                        <div className="empty-state-icon">
                            <Search size={32} />
                        </div>

                        <h3>No matching events found</h3>

                        <p>
                            We couldn't find any events matching
                            "{search || category}". Try another search.
                        </p>

                        <button
                            className="modern-primary-btn"
                            onClick={() => {
                                setSearch("");
                                setCategory("All");
                            }}
                        >
                            Clear Search & Filters
                            <ArrowRight size={17} />
                        </button>
                    </div>
                ) : (

                    /* EVENT CARDS */
                    <div className="modern-events-grid">

                        {filteredEvents.map((event) => (
                            <article
                                className="modern-event-card"
                                key={event._id}
                            >

                                <div className="modern-event-image">

                                    {event.image ? (
                                        <img
                                            src={event.image}
                                            alt={event.title}
                                        />
                                    ) : (
                                        <div className="modern-event-placeholder">
                                            <CalendarDays size={42} />
                                            <span>EVENTSPHERE</span>
                                        </div>
                                    )}

                                    <span className="modern-event-category">
                                        {event.category || "Campus Event"}
                                    </span>
                                </div>

                                <div className="modern-event-content">

                                    <h3>{event.title}</h3>

                                    <p className="modern-event-description">
                                        {event.description}
                                    </p>

                                    <div className="modern-event-details">

                                        <div>
                                            <CalendarDays size={16} />
                                            <span>
                                                {new Date(event.date).toLocaleDateString(
                                                    "en-IN",
                                                    {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric"
                                                    }
                                                )}
                                            </span>
                                        </div>

                                        <div>
                                            <Clock size={16} />
                                            <span>{event.time}</span>
                                        </div>

                                        <div>
                                            <MapPin size={16} />
                                            <span>{event.venue}</span>
                                        </div>

                                        <div>
                                            <Users size={16} />
                                            <span>{event.capacity} seats</span>
                                        </div>
                                    </div>

                                    <div className="modern-event-footer">

                                        <span className="event-status">
                                            <span></span>
                                            Approved
                                        </span>

                                        {user?.role === "student" || !user ? (
                                            <button
                                                className="modern-register-btn"
                                                onClick={() =>
                                                    handleRegister(event._id)
                                                }
                                                disabled={
                                                    registeringId === event._id
                                                }
                                            >
                                                {registeringId === event._id
                                                    ? "Registering..."
                                                    : user
                                                        ? "Register Now"
                                                        : "Login to Register"}

                                                <ArrowRight size={16} />
                                            </button>
                                        ) : (
                                            <span className="organizer-view-label">
                                                Organizer View
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {/* BOTTOM BANNER */}
            <section className="modern-bottom-banner">
                <div>
                    <span>YOUR NEXT EXPERIENCE STARTS HERE</span>

                    <h2>
                        Don't just attend college. Experience it.
                    </h2>

                    <p>
                        Discover, participate and make every campus moment count.
                    </p>
                </div>

                <Sparkles size={48} />
            </section>

            {/* FOOTER */}
            <footer className="modern-home-footer">
                <span>EventSphere © 2027</span>
                <span>
                    Connecting people through campus experiences.
                </span>
            </footer>

        </div>
    );
};

export default Home;
