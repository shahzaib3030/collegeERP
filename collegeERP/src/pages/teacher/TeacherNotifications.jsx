
import { useState, useEffect, useCallback } from "react";
import Layout from "../../components/Layout";
import {
  Bell,
  CheckCircle,
  Trash2,
} from "lucide-react";

function TeacherNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const API_URL = `${import.meta.env.VITE_API_URL}/notifications`;

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionStorage.getItem("token") || ""}`,
  });

  // Fetch real notifications from MongoDB
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401 || response.status === 403
            ? "Your session may have expired. Please log in again."
            : "Failed to load notifications."
        );
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid notifications response from server.");
      }

      // Teachers should see notifications for All or Teachers.
      const teacherNotifications = data.filter(
        (notification) =>
          notification.target === "All" ||
          notification.target === "Teachers"
      );

      setNotifications(teacherNotifications);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Mark a notification as read in MongoDB
  const markAsRead = async (id) => {
    try {
      setActionLoading(id);
      setError("");

      const response = await fetch(`${API_URL}/${id}/read`, {
        method: "PATCH",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to mark as read.");
      }

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === id
            ? { ...notification, read: true }
            : notification
        )
      );
    } catch (err) {
      setError(err.message || "Failed to mark notification as read.");
    } finally {
      setActionLoading("");
    }
  };

  // Delete a notification from MongoDB
  const deleteNotification = async (id) => {
    try {
      setActionLoading(id);
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete notification.");
      }

      setNotifications((previous) =>
        previous.filter((notification) => notification._id !== id)
      );
    } catch (err) {
      setError(err.message || "Failed to delete notification.");
    } finally {
      setActionLoading("");
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <Layout role="teacher">
      <div className="students-page">
        {/* HEADER */}
        <div className="page-header">
          <div>
            <h1>Notifications</h1>
            <p>View important updates and notifications.</p>
          </div>
        </div>

        {/* SUMMARY */}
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

        {/* ERROR MESSAGE */}
        {error && (
          <div
            style={{
              marginTop: "20px",
              padding: "12px 16px",
              background: "#fff1f2",
              color: "#b91c1c",
              borderRadius: "8px",
            }}
          >
            {error}
            <button
              onClick={fetchNotifications}
              style={{
                marginLeft: "12px",
                padding: "6px 10px",
                cursor: "pointer",
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* NOTIFICATIONS */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            marginTop: "25px",
          }}
        >
          {loading ? (
            <div className="no-results">
              Loading notifications...
            </div>
          ) : (
            <>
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
                    gap: "20px",
                    boxShadow: notification.read
                      ? "0 4px 14px rgba(0,0,0,0.04)"
                      : "0 5px 18px rgba(79,70,229,0.08)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: "15px",
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        width: "46px",
                        height: "46px",
                        borderRadius: "12px",
                        background: notification.read
                          ? "#f3f4f6"
                          : "#eef2ff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Bell size={21} />
                    </div>

                    <div style={{ minWidth: 0 }}>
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
                          flexWrap: "wrap",
                        }}
                      >
                        <span>{notification.type || "General"}</span>
                        <span>
                          {formatDate(notification.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      alignItems: "flex-start",
                      flexShrink: 0,
                    }}
                  >
                    {!notification.read && (
                      <button
                        title="Mark as read"
                        disabled={actionLoading === notification._id}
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
                        <CheckCircle size={17} />
                      </button>
                    )}

                    <button
                      title="Delete"
                      disabled={actionLoading === notification._id}
                      onClick={() =>
                        deleteNotification(notification._id)
                      }
                      style={{
                        border: "none",
                        background: "#fff1f2",
                        color: "#dc2626",
                        borderRadius: "8px",
                        padding: "9px",
                        cursor: "pointer",
                      }}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}

              {notifications.length === 0 && !error && (
                <div className="no-results">
                  No notifications available.
                </div>
              )}
            </>
          )}
        </div>

       
      </div>
    </Layout>
  );
}

export default TeacherNotifications;
