
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import MyEvents from "./pages/MyEvents";

import { useAuth } from "./context/AuthContext";

const ProtectedRoute = ({ children }) => {
    const { user } = useAuth();

    return user ? children : <Navigate to="/login" />;
};

const App = () => {
    const { user } = useAuth();

    return (
        <BrowserRouter>
            <Navbar />

            <Routes>
                <Route path="/" element={<Home />} />

                <Route
                    path="/login"
                    element={
                        user ? <Navigate to="/dashboard" /> : <Login />
                    }
                />

                <Route
                    path="/signup"
                    element={
                        user ? <Navigate to="/dashboard" /> : <Signup />
                    }
                />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-events"
                    element={
                        <ProtectedRoute>
                            {user?.role === "student"
                                ? <MyEvents />
                                : <Navigate to="/dashboard" />}
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/" />}
                />
            </Routes>
        </BrowserRouter>
    );
};

export default App;
