
import { createContext, useContext, useState } from "react";
import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [loading, setLoading] = useState(false);

    // Login
    const login = async (email, password) => {
        setLoading(true);

        try {
            const response = await API.post("/auth/login", {
                email,
                password
            });

            const { token, user } = response.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            setUser(user);

            return { success: true, user };

        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Login failed."
            };
        } finally {
            setLoading(false);
        }
    };

    // Signup
    const signup = async (name, email, password, role = "student") => {
        setLoading(true);

        try {
            const response = await API.post("/auth/signup", {
                name,
                email,
                password,
                role
            });

            const { token, user } = response.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            setUser(user);

            return { success: true, user };

        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Signup failed."
            };
        } finally {
            setLoading(false);
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, signup, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook
export const useAuth = () => useContext(AuthContext);
