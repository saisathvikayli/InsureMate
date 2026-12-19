import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // when the page opens, check if the saved token is still valid
  useEffect(() => {
    const token = localStorage.getItem("insuremate_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/users/me")
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem("insuremate_token"))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (data) => {
    localStorage.setItem("insuremate_token", data.token);
    setUser(data.user);
  };

  const register = async (name, email, password) => {
    const res = await api.post("/auth/register", { name, email, password });
    saveSession(res.data);
  };

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    saveSession(res.data);
  };

  const guestLogin = async () => {
    const res = await api.post("/auth/guest");
    saveSession(res.data);
  };

  const logout = () => {
    localStorage.removeItem("insuremate_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, register, login, guestLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}