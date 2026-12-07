
import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { Bell, Plus, Trash2 } from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}/notifications`;

const getAuthHeaders = (json = false) => ({
  ...(json ? { "Content-Type": "application/json" } : {}),
  Authorization: `Bearer ${sessionStorage.getItem("token") || ""}`,
});

function Notifications() {
  const [showForm, setShowForm] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState("");

  const emptyForm = {
    title: "",
    message: "",
    audience: "All",
    type: "General",
  };

  const [newNotification, setNewNotification] = useState(emptyForm);

  const formatDate = (date) => {
    if (!date) return "Recently";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Recently";

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const fromApiNotification = (item) => ({
    id: item._id,
    title: item.title,
    message: item.message,
    audience: item.target || "All",
    type: item.type || "General",
    date: formatDate(item.createdAt),
  });

  // LOAD NOTIFICATIONS
  const loadNotifications = async () => {
    try {
      setApiError("");

      const response = await fetch(API_URL, {
        headers: getAuthHeaders(),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ||
            data.error ||
            `Failed to load notifications (${response.status}).`
        );
      }

      const notificationList = Array.isArray(data)
        ? data
        : data.notifications || [];

      setNotifications(notificationList.map(fromApiNotification));
    } catch (error) {
      setApiError(
        error.message || "Could not connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  // OPEN FORM
  const openForm = () => {
    setNewNotification({ ...emptyForm });
    setApiError("");
    setShowForm(true);
  };

  // CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setNewNotification({ ...emptyForm });
  };

  // ADD NOTIFICATION
  const handleAddNotification = async () => {
    if (
      !newNotification.title.trim() ||
      !newNotification.message.trim()
    ) {
      alert("Please fill in the title and message.");
      return;
    }

    try {
      setSaving(true);
      setApiError("");

      const response = await fetch(API_URL, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          title: newNotification.title.trim(),
          message: newNotification.message.trim(),
          target: newNotification.audience,
          type: newNotification.type,
          createdBy: "Admin",
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ||
            data.error ||
            `Failed to publish notification (${response.status}).`
        );
      }

      closeForm();
      await loadNotifications();
    } catch (error) {
      setApiError(
        error.message || "Could not publish notification."
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE NOTIFICATION
  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this notification?"
      )
    ) {
      return;
    }

    try {
      setApiError("");

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ||
            data.error ||
            `Failed to delete notification (${response.status}).`
        );
      }

      setNotifications((current) =>
        current.filter((notification) => notification.id !== id)
      );
    } catch (error) {
      setApiError(
        error.message || "Could not delete notification."
      );
    }
  };

  return (
    <Layout role="admin">
      <div className="students-page">
        <div className="page-header">
          <div>
            <h1>Notifications</h1>
            <p>Create and manage college notifications.</p>
          </div>

          <button className="add-btn" onClick={openForm}>
            <Plus size={18} />
            Create Notification
          </button>
        </div>

        {apiError && (
          <p
            role="alert"
            style={{ color: "#dc2626", marginTop: "15px" }}
          >
            {apiError}
          </p>
        )}

        {showForm && (
          <div className="add-student-form">
            <h2>Create Notification</h2>

            <input
              type="text"
              placeholder="Notification Title"
              value={newNotification.title}
              onChange={(e) =>
                setNewNotification({
                  ...newNotification,
                  title: e.target.value,
                })
              }
            />

            <textarea
              placeholder="Write notification message..."
              value={newNotification.message}
              onChange={(e) =>
                setNewNotification({
                  ...newNotification,
                  message: e.target.value,
                })
              }
              rows="4"
            />

            <select
              value={newNotification.audience}
              onChange={(e) =>
                setNewNotification({
                  ...newNotification,
                  audience: e.target.value,
                })
              }
            >
              <option value="All">All</option>
              <option value="Students">Students</option>
              <option value="Teachers">Teachers</option>
              <option value="Administrators">Administrators</option>
            </select>

            <select
              value={newNotification.type}
              onChange={(e) =>
                setNewNotification({
                  ...newNotification,
                  type: e.target.value,
                })
              }
            >
              <option value="General">General</option>
              <option value="Attendance">Attendance</option>
              <option value="Performance">Performance</option>
              <option value="Exam">Exam</option>
              <option value="Announcement">Announcement</option>
            </select>

            <div className="form-buttons">
              <button onClick={closeForm} disabled={saving}>
                Cancel
              </button>

              <button
                className="add-btn"
                onClick={handleAddNotification}
                disabled={saving}
              >
                {saving ? "Publishing..." : "Publish Notification"}
              </button>
            </div>
          </div>
        )}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            marginTop: "25px",
          }}
        >
          {loading ? (
            <p>Loading notifications...</p>
          ) : (
            <>
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  style={{
                    background: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "14px",
                    padding: "20px",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "20px",
                    boxShadow: "0 4px 14px rgba(0,0,0,0.05)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: "15px",
                      flex: 1,
                    }}
                  >
                    <div
                      style={{
                        width: "45px",
                        height: "45px",
                        borderRadius: "12px",
                        background: "#eef2ff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Bell size={21} />
                    </div>

                    <div>
                      <h3 style={{ margin: "0 0 6px" }}>
                        {notification.title}
                      </h3>

                      <p
                        style={{
                          margin: "0 0 10px",
                          color: "#666",
                          lineHeight: "1.5",
                        }}
                      >
                        {notification.message}
                      </p>

                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexWrap: "wrap",
                          alignItems: "center",
                        }}
                      >
                        <span className="status active-status">
                          {notification.audience}
                        </span>

                        <span style={{ color: "#666", fontSize: "14px" }}>
                          {notification.type}
                        </span>

                        <span style={{ color: "#999", fontSize: "13px" }}>
                          {notification.date}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    title="Delete"
                    aria-label={`Delete ${notification.title}`}
                    onClick={() => handleDelete(notification.id)}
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
              ))}

              {notifications.length === 0 && (
                <div className="no-results">
                  No notifications available.
                </div>
              )}
            </>
          )}
        </div>

        <div className="table-footer">
          <span>{notifications.length} notifications</span>
        </div>
      </div>
    </Layout>
  );
}

export default Notifications;
