import { Clock } from "lucide-react";

const classes = [
  { name: "Database Management System", time: "09:00 AM - 10:00 AM" },
  { name: "Web Technologies", time: "11:00 AM - 12:00 PM" },
  { name: "Data Structures", time: "02:00 PM - 03:00 PM" }
];

function TodayClasses() {
  return (
    <div
      style={{
        background: "white",
        border: "1px solid #e5e7eb",
        borderRadius: "14px",
        padding: "22px",
        boxShadow: "0 4px 14px rgba(0,0,0,0.05)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>Today's Classes</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        {classes.map(({ name, time }) => (
          <div
            key={name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "12px",
              background: "#f8fafc",
              borderRadius: "10px"
            }}
          >
            <Clock size={20} />
            <div>
              <strong>{name}</strong>
              <p style={{ margin: "4px 0 0", color: "#666" }}>{time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TodayClasses;
