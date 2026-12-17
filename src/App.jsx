import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";

function App() {
  return (
    <Layout>
      <Home />
    </Layout>
  );
}

import { Navigate } from "react-router-dom";

export default function App() {
  return <Navigate to="/login" replace />;
}
