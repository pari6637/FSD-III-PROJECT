
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Sparkles, LogOut, LayoutDashboard, CalendarDays } from "lucide-react";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="navbar premium-navbar">

            <NavLink to="/" className="logo premium-logo">
                <span className="logo-icon">
                    <Sparkles size={23} />
                </span>

                <span>
                    Event<span className="logo-highlight">Sphere</span>
                    <small>CAMPUS. CONNECT. CELEBRATE.</small>
                </span>
            </NavLink>

            <div className="nav-links premium-nav-links">

                <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                        isActive ? "nav-item active-nav" : "nav-item"
                    }
                >
                    Home
                </NavLink>

                {user && (
                    <NavLink
                        to="/dashboard"
                        className={({ isActive }) =>
                            isActive ? "nav-item active-nav" : "nav-item"
                        }
                    >
                        <LayoutDashboard size={17} />
                        Dashboard
                    </NavLink>
                )}

                {user?.role === "student" && (
                    <NavLink
                        to="/my-events"
                        className={({ isActive }) =>
                            isActive ? "nav-item active-nav" : "nav-item"
                        }
                    >
                        <CalendarDays size={17} />
                        My Events
                    </NavLink>
                )}

                {user ? (
                    <div className="navbar-user-area">
                        <span className="navbar-user-label">
                            {user.name || user.role}
                        </span>

                        <button
                            className="navbar-logout-btn"
                            onClick={handleLogout}
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </div>
                ) : (
                    <div className="navbar-auth-buttons">
                        <NavLink to="/login" className="navbar-login-btn">
                            Login
                        </NavLink>

                        <NavLink to="/signup" className="navbar-signup-btn">
                            Get Started
                        </NavLink>
                    </div>
                )}

            </div>
        </nav>
    );
};

export default Navbar;
