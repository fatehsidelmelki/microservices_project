function Card({ title, value }) {
  return (
    <div style={card}>
      <h4>{title}</h4>
      <h2>{value}</h2>
    </div>
  )
}

const card = {
  background: "#1e293b",
  padding: "20px",
  borderRadius: "12px",
  color: "white"
}

export default Card