import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../firebase";

const BACKEND_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("attendee");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function doRegister(e) {
    e.preventDefault();
    setError("");
    try {
    
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      console.log("firebase created", email);

      const token = await credential.user.getIdToken();
      const res = await fetch(`${BACKEND_URL}/auth/save-role`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email, role, name }),
      });

      if (!res.ok) {
        throw new Error("Could not save role");
      }

      const data = await res.json();
      console.log("backend saved role", data);

      localStorage.setItem("role", role);
      localStorage.setItem("name", name);

      if (role === "organizer") {
        navigate("/organizer-dashboard");
      } else {
        navigate("/attendee-dashboard");
      }
    } catch (err) {
      console.log(err.code, err.message);
      if (err.code === "auth/email-already-in-use") {
        setError("This email is already used");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be 6 characters or more");
      } else {
        setError(err.message || "Something went wrong, try again");
      }
    }
  }

  return (
    <div style={{ maxWidth: "400px", margin: "40px auto", padding: "20px", border: "1px solid #ddd", borderRadius: "8px" }}>
      <h2>Create Account</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={doRegister} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <input placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="attendee">Attendee</option>
          <option value="organizer">Organizer</option>
        </select>
        <button type="submit">Register</button>
      </form>
      <p>Already have account? <Link to="/login">Login</Link></p>
    </div>
  );
}