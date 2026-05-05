import axiosInstance from "../axiosInstance";
import Cookies from "js-cookie";

const BASE = "/api/auth";

const COOKIE_OPTIONS = {
  expires: 7,
  secure: false,
  sameSite: "Strict",
};

class AuthService {

  #saveUser(user) {
    if (user) {
      const { username, role } = user;
      Cookies.set("user", JSON.stringify({ username, role }), COOKIE_OPTIONS);
    }
  }

  // ── Login ──
  async login(data) {
    const res = await axiosInstance.post(`${BASE}/login`, data);
    // res.data = { token: null, username, role }
    this.#saveUser(res.data);
    return res.data;
  }

  // ── Register ──
  register(data) {
    return axiosInstance.post(`${BASE}/register`, data);
  }

  // ── Logout ──
  async logout() {
    try {
      await axiosInstance.post(`${BASE}/logout`);
    } catch {
      // even if request fails, clear cookie
    } finally {
      Cookies.remove("user");
    }
  }

  // ── Get User ──
  getUser() {
    try{
    const user = Cookies.get("user");
    return user ? JSON.parse(user) : null;
  }catch{
    Cookies.remove("user");
    return null;
  }
}

  // ── Is Logged In ──
  isAuthenticated() {
    try{
    return !!Cookies.get("user");
  } catch {
    return false;
  }
  }

  // ── Get Role ──
  getRole() {
    const user = this.getUser();
    return user?.role || null;
  }
}

export default new AuthService();