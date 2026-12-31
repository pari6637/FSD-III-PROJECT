
import { useEffect, useState } from "react";
import API from "../services/api";
import { QRCodeCanvas } from "qrcode.react";

const MyEvents = () => {
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const fetchRegistrations = async () => {
        try {
            const response = await API.get("/registrations/my");

            setRegistrations(
                response.data.registrations || response.data
            );
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to load your registrations."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRegistrations();
    }, []);

    const handleCancel = async (registrationId) => {
        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this registration?"
        );

        if (!confirmCancel) return;

        try {
            await API.delete(`/registrations/${registrationId}`);

            alert("Registration cancelled successfully!");

            fetchRegistrations();
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to cancel registration."
            );
        }
    };

    if (loading) {
        return <p>Loading your registrations...</p>;
    }

    return (
        <div className="my-events-page">
            <h1>My Events</h1>
            <p>Manage your event registrations and QR codes.</p>

            {message ? (
                <p>{message}</p>
            ) : registrations.length === 0 ? (
                <p>You haven't registered for any events yet.</p>
            ) : (
                <div className="events-grid">
                    {registrations.map((registration) => (
                        <div
                            className="event-card"
                            key={registration._id}
                        >
                            <div className="event-content">
                                <h2>{registration.event?.title}</h2>

                                <p>
                                    {registration.event?.description}
                                </p>

                                <p>
                                    <strong>Date:</strong>{" "}
                                    {new Date(
                                        registration.event?.date
                                    ).toLocaleDateString()}
                                </p>

                                <p>
                                    <strong>Time:</strong>{" "}
                                    {registration.event?.time}
                                </p>

                                <p>
                                    <strong>Venue:</strong>{" "}
                                    {registration.event?.venue}
                                </p>

                                <h3>Your Registration QR Code</h3>

                                <QRCodeCanvas
                                    value={registration.qrCode}
                                    size={150}
                                />

                                <p>
                                    Show this QR code at the event
                                    entrance.
                                </p>

                                <button
                                    className="cancel-btn"
                                    onClick={() =>
                                        handleCancel(registration._id)
                                    }
                                >
                                    Cancel Registration
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyEvents;
