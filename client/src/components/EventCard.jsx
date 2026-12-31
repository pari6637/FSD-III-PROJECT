
import { CalendarDays, Clock, MapPin, Users } from "lucide-react";

const EventCard = ({ event, onRegister, user }) => {
    return (
        <div className="event-card">
            <div className="event-image">
                {event.image ? (
                    <img src={event.image} alt={event.title} />
                ) : (
                    <div className="event-placeholder">
                        {event.category}
                    </div>
                )}
            </div>

            <div className="event-content">
                <span className="event-category">
                    {event.category}
                </span>

                <h3>{event.title}</h3>

                <p>{event.description}</p>

                <div className="event-details">
                    <span>
                        <CalendarDays size={16} />
                        {new Date(event.date).toLocaleDateString()}
                    </span>

                    <span>
                        <Clock size={16} />
                        {event.time}
                    </span>

                    <span>
                        <MapPin size={16} />
                        {event.venue}
                    </span>

                    <span>
                        <Users size={16} />
                        {event.capacity} seats
                    </span>
                </div>

                {user?.role === "student" && (
                    <button
                        className="register-btn"
                        onClick={() => onRegister(event._id)}
                    >
                        Register Now
                    </button>
                )}
            </div>
        </div>
    );
};

export default EventCard;
