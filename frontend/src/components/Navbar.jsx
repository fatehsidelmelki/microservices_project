import { getRole } from "../auth/auth"
import { Link } from "react-router-dom"

function Navbar() {
  const role = getRole()

  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      padding: "15px",
      background: "#0f172a",
      color: "white"
    }}>
      <h3>Fiber Platform</h3>

      <div style={{ display: "flex", gap: "15px" }}>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/tickets">Tickets</Link>

        {role === "admin" && <Link to="/admin">Admin</Link>}
        {role === "technician" && <Link to="/tech">Tech Panel</Link>}
      </div>
    </div>
  )
}

export default Navbar