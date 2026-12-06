import { createContext, useContext, useEffect, useState } from "react";
import api, { unwrap } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("careerbridge_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api.get("/auth/me")
      .then((response) => {
        const payload = unwrap(response);
        setUser(payload.user || payload);
      })
      .catch(() => {
        localStorage.removeItem("careerbridge_token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    const payload = unwrap(response);
    const token = payload.token || response.data?.token;
    const loggedInUser = payload.user || response.data?.user;
    if (!token || !loggedInUser) throw new Error("The login response did not include a token and user.");
    localStorage.setItem("careerbridge_token", token);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (details) => {
    const response = await api.post("/auth/register", details);
    const payload = unwrap(response);
    const token = payload.token || response.data?.token;
    const newUser = payload.user || response.data?.user;
    if (token && newUser) {
      localStorage.setItem("careerbridge_token", token);
      setUser(newUser);
      return newUser;
    }
    return login({ email: details.email, password: details.password });
  };

  const logout = () => {
    localStorage.removeItem("careerbridge_token");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
