import { useAuth } from "../context/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
export default function OrganizerDashboard() {
  const { user, role } = useAuth();
  return <div style={{ padding: 20 }}><h2>Organizer Dashboard</h2><p>Welcome {user?.displayName || user?.email} - Role: {role}</p><button onClick={() => signOut(auth)}>Logout</button></div>;
}