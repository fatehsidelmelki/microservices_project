function Notification({ msg }) {
  return (
    <div style={{
      position: "fixed",
      top: 20,
      right: 20,
      background: "#22c55e",
      padding: "10px",
      borderRadius: "8px"
    }}>
      {msg}
    </div>
  )
}

export default Notification