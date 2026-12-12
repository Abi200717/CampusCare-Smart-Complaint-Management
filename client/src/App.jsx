import { useEffect, useState } from "react";
import api from "./services/api";

function App() {
  const [message, setMessage] = useState("Connecting...");
  const [error, setError] = useState("");

  useEffect(() => {
    const testConnection = async () => {
      try {
        const response = await api.get("/");
        setMessage(response.data.message);
      } catch (err) {
        setError("Unable to connect to backend.");
        console.error(err);
      }
    };

    testConnection();
  }, []);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Arial", background: "#f1f5f9" }}>
      <h1>CampusCare</h1>
      <h2>Smart Campus Complaint Management</h2>
      {error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : (
        <p style={{ color: "green" }}>{message}</p>
      )}
    </div>
  );
}

export default App;