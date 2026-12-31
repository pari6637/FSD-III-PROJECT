
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <Link to="/" className="logo">
                EventSphere
            </Link>

            <div className="nav-links">
                <Link to="/">Home</Link>

                {user && (
                    <>
                        <Link to="/dashboard">Dashboard</Link>

                        {user.role === "student" && (
                            <Link to="/my-events">My Events</Link>
                        )}
                    </>
                )}

                {user ? (
                    <button onClick={handleLogout}>
                        Logout
                    </button>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/signup">Sign Up</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
