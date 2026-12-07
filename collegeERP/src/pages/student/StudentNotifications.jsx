
import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { Bell, CheckCircle } from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}`;

function StudentNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("token");

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await fetch(`${API_URL}/notifications`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to load notifications");
        }

        const data = await response.json();
        setNotifications(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [token]);

  const markAsRead = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/notifications/${id}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to mark notification as read");
      }

      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === id
            ? { ...notification, read: true }
            : notification
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  return (
    <Layout role="student">
      <div className="students-page">
        <div className="page-header">
          <div>
            <h1>Notifications</h1>
            <p>View important academic updates and announcements.</p>
          </div>
        </div>

        <div className="dashboard-cards">
          <div className="card">
            <Bell size={25} />
            <div>
              <h3>Total Notifications</h3>
              <h2>{notifications.length}</h2>
            </div>
          </div>

          <div className="card">
            <Bell size={25} />
            <div>
              <h3>Unread</h3>
              <h2>{unreadCount}</h2>
            </div>
          </div>
        </div>

        {loading ? (
          <p>Loading notifications...</p>
        ) : error ? (
          <p>{error}</p>
        ) : notifications.length === 0 ? (
          <p style={{ marginTop: "25px" }}>
            No notifications available.
          </p>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              marginTop: "25px",
            }}
          >
            {notifications.map((notification) => (
              <div
                key={notification._id}
                style={{
                  background: "white",
                  border: notification.read
                    ? "1px solid #e5e7eb"
                    : "1px solid #c7d2fe",
                  borderRadius: "14px",
                  padding: "20px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "20px",
                  boxShadow: "0 4px 14px rgba(0,0,0,0.05)",
                }}
              >
                <div style={{ display: "flex", gap: "15px", flex: 1 }}>
                  <div
                    style={{
                      width: "46px",
                      height: "46px",
                      borderRadius: "12px",
                      background: notification.read ? "#f3f4f6" : "#eef2ff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Bell size={21} />
                  </div>

                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap",
                      }}
                    >
                      <h3 style={{ margin: 0 }}>
                        {notification.title}
                      </h3>

                      {!notification.read && (
                        <span className="status active-status">
                          New
                        </span>
                      )}
                    </div>

                    <p
                      style={{
                        margin: "8px 0",
                        color: "#666",
                        lineHeight: "1.5",
                      }}
                    >
                      {notification.message}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        gap: "15px",
                        color: "#888",
                        fontSize: "13px",
                      }}
                    >
                      <span>{notification.type}</span>
                      <span>
                        {new Date(notification.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {!notification.read && (
                  <button
                    title="Mark as read"
                    onClick={() => markAsRead(notification._id)}
                    style={{
                      border: "none",
                      background: "#ecfdf3",
                      color: "#15803d",
                      borderRadius: "8px",
                      padding: "9px",
                      cursor: "pointer",
                    }}
                  >
                    <CheckCircle size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="table-footer">
          <span>
            {unreadCount} unread notification
            {unreadCount !== 1 ? "s" : ""}
          </span>
        </div>
      </div>
    </Layout>
  );
}

export default StudentNotifications;
