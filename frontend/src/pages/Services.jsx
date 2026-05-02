const services = [
  { name: "Auth Service", url: "8001" },
  { name: "Ticket Service", url: "8003" },
  { name: "Notification Service", url: "8002" }
]

function Services() {
  return (
    <div className="main">
      <h1>API Gateway</h1>

      {services.map((s, i) => (
        <div key={i} className="card">
          {s.name} - http://127.0.0.1:{s.url}
        </div>
      ))}
    </div>
  )
}

export default Services