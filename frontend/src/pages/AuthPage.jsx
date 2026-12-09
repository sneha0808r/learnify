import React, { useState } from "react";
import { Eye, EyeOff, ArrowRight, User, Lock, Mail, Phone, MapPin, GraduationCap, BookOpen } from "lucide-react";

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [classDivision, setClassDivision] = useState("12th");
  const [stream, setStream] = useState("Commerce");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "login"
          ? { username, password }
          : {
              username,
              password,
              class_division: classDivision,
              stream: classDivision === "10th" ? null : stream,
              email: email || null,
              phone: phone || null,
              city: city || null,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || "Authentication failed.");
      } else {
        localStorage.setItem("learnify_token", data.access_token);
        localStorage.setItem("learnify_user", JSON.stringify(data.user));
        onAuthSuccess(data.user, data.access_token);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputWrap = {
    display: "flex",
    alignItems: "center",
    gap: "0.6rem",
    background: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: "10px",
    padding: "0.65rem 0.85rem",
    color: "#f8fafc",
  };

  const inputStyle = {
    background: "transparent",
    border: "none",
    outline: "none",
    color: "#f8fafc",
    width: "100%",
    fontSize: "0.92rem",
  };

  const labelStyle = {
    display: "block",
    fontSize: "0.7rem",
    fontWeight: 700,
    letterSpacing: "0.06em",
    color: "#94a3b8",
    marginBottom: "0.35rem",
    textTransform: "uppercase",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top, #0f172a 0%, #020617 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem 1rem",
      }}
    >
      <style>{`
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 1000px #0f172a inset !important;
          -webkit-text-fill-color: #f8fafc !important;
          caret-color: #f8fafc;
        }
      `}</style>
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#0b1120",
          border: "1px solid #1e293b",
          borderRadius: "16px",
          padding: "2rem 1.75rem",
          boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
          color: "#f8fafc",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              margin: "0 auto 0.6rem",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #3b82f6, #10b981)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BookOpen size={22} color="#fff" />
          </div>
          <div style={{ fontSize: "1.4rem", fontWeight: 800 }}>Learnify</div>
          <div style={{ fontSize: "0.65rem", letterSpacing: "0.14em", color: "#64748b", marginTop: "0.15rem" }}>
            BETTER PRACTICE • BRIGHTER WRITING
          </div>
          <h2 style={{ margin: "1rem 0 0.25rem", fontSize: "1.25rem", fontWeight: 700 }}>
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h2>
          <p style={{ margin: 0, fontSize: "0.85rem", color: "#94a3b8" }}>
            {mode === "login" ? "Sign in to continue your practice" : "Register to begin practice sessions"}
          </p>
        </div>

        {error && (
          <div
            style={{
              background: "rgba(239,68,68,0.12)",
              border: "1px solid rgba(239,68,68,0.4)",
              color: "#fca5a5",
              padding: "0.6rem 0.85rem",
              borderRadius: "8px",
              fontSize: "0.84rem",
              marginBottom: "1rem",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
          <div>
            <label style={labelStyle}>Username</label>
            <div style={inputWrap}>
              <User size={16} color="#64748b" />
              <input
                type="text"
                required
                placeholder="3–40 chars (letters, numbers, _)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Password</label>
            <div style={inputWrap}>
              <Lock size={16} color="#64748b" />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder={mode === "login" ? "Enter password" : "6–128 characters"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                style={{ background: "transparent", border: "none", color: "#64748b", cursor: "pointer", padding: 0 }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {mode === "signup" && (
            <>
              <div>
                <label style={labelStyle}>Confirm Password</label>
                <div style={inputWrap}>
                  <Lock size={16} color="#64748b" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Class Division</label>
                <div style={inputWrap}>
                  <GraduationCap size={16} color="#64748b" />
                  <select
                    value={classDivision}
                    onChange={(e) => setClassDivision(e.target.value)}
                    style={{ ...inputStyle, background: "#0f172a" }}
                  >
                    <option value="10th">Class 10th</option>
                    <option value="11th">Class 11th</option>
                    <option value="12th">Class 12th</option>
                  </select>
                </div>
              </div>

              {(classDivision === "11th" || classDivision === "12th") && (
                <div>
                  <label style={labelStyle}>Academic Branch / Stream</label>
                  <div style={inputWrap}>
                    <BookOpen size={16} color="#64748b" />
                    <select
                      value={stream}
                      onChange={(e) => setStream(e.target.value)}
                      style={{ ...inputStyle, background: "#0f172a" }}
                    >
                      <option value="PCM">PCM (Physics, Chemistry, Maths)</option>
                      <option value="PCB">PCB (Physics, Chemistry, Biology)</option>
                      <option value="Commerce">Commerce</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label style={labelStyle}>Email Address</label>
                <div style={inputWrap}>
                  <Mail size={16} color="#64748b" />
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Phone Number</label>
                <div style={inputWrap}>
                  <Phone size={16} color="#64748b" />
                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>City</label>
                <div style={inputWrap}>
                  <MapPin size={16} color="#64748b" />
                  <input
                    type="text"
                    placeholder="Enter your city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "0.4rem",
              background: "linear-gradient(135deg, #6366f1, #4f46e5)",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              padding: "0.75rem",
              fontWeight: 700,
              fontSize: "0.95rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.4rem",
            }}
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Register"} <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "1.25rem", fontSize: "0.85rem", color: "#94a3b8" }}>
          {mode === "login" ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError("");
                }}
                style={{ background: "none", border: "none", color: "#818cf8", fontWeight: 600, cursor: "pointer" }}
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                style={{ background: "none", border: "none", color: "#818cf8", fontWeight: 600, cursor: "pointer" }}
              >
                Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
