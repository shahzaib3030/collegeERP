import { useState } from "react";
import Layout from "../../components/Layout";
import {
  Bell,
  Plus,
  Trash2
} from "lucide-react";

function Notifications() {

  const [showForm, setShowForm] = useState(false);

  const [newNotification, setNewNotification] = useState({
    title: "",
    message: "",
    audience: "All",
    type: "General"
  });

  const [notifications, setNotifications] = useState([
    {
      id: "NOT001",
      title: "Welcome to College ERP",
      message: "The new College ERP system is now available.",
      audience: "All",
      type: "General",
      date: "18 Sep 2026"
    },
    {
      id: "NOT002",
      title: "Attendance Reminder",
      message: "Please make sure today's attendance is updated.",
      audience: "Teachers",
      type: "Attendance",
      date: "18 Sep 2026"
    },
    {
      id: "NOT003",
      title: "Performance Records Updated",
      message: "Student performance records have been updated.",
      audience: "Students",
      type: "Performance",
      date: "17 Sep 2026"
    }
  ]);


  // OPEN FORM

  const openForm = () => {

    setNewNotification({
      title: "",
      message: "",
      audience: "All",
      type: "General"
    });

    setShowForm(true);
  };


  // CLOSE FORM

  const closeForm = () => {
    setShowForm(false);
  };


  // ADD NOTIFICATION

  const handleAddNotification = () => {

    if (
      !newNotification.title ||
      !newNotification.message
    ) {
      alert("Please fill all required fields");
      return;
    }

    const notification = {
      id: `NOT${String(notifications.length + 1).padStart(3, "0")}`,
      title: newNotification.title,
      message: newNotification.message,
      audience: newNotification.audience,
      type: newNotification.type,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    };

    setNotifications([
      notification,
      ...notifications
    ]);

    setNewNotification({
      title: "",
      message: "",
      audience: "All",
      type: "General"
    });

    setShowForm(false);
  };


  // DELETE NOTIFICATION

  const handleDelete = (id) => {

    setNotifications(
      notifications.filter(
        (notification) => notification.id !== id
      )
    );
  };


  return (
    <Layout role="admin">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>Notifications</h1>

            <p>
              Create and manage college notifications.
            </p>
          </div>

          <button
            className="add-btn"
            onClick={openForm}
          >
            <Plus size={18} />
            Create Notification
          </button>

        </div>


        {/* ADD NOTIFICATION FORM */}

        {showForm && (

          <div className="add-student-form">

            <h2>
              Create Notification
            </h2>


            <input
              type="text"
              placeholder="Notification Title"
              value={newNotification.title}
              onChange={(e) =>
                setNewNotification({
                  ...newNotification,
                  title: e.target.value
                })
              }
            />


            <textarea
              placeholder="Write notification message..."
              value={newNotification.message}
              onChange={(e) =>
                setNewNotification({
                  ...newNotification,
                  message: e.target.value
                })
              }
              rows="4"
            />


            <select
              value={newNotification.audience}
              onChange={(e) =>
                setNewNotification({
                  ...newNotification,
                  audience: e.target.value
                })
              }
            >
              <option>All</option>
              <option>Students</option>
              <option>Teachers</option>
              <option>Administrators</option>
            </select>


            <select
              value={newNotification.type}
              onChange={(e) =>
                setNewNotification({
                  ...newNotification,
                  type: e.target.value
                })
              }
            >
              <option>General</option>
              <option>Attendance</option>
              <option>Performance</option>
              <option>Exam</option>
              <option>Announcement</option>
            </select>


            <div className="form-buttons">

              <button onClick={closeForm}>
                Cancel
              </button>

              <button
                className="add-btn"
                onClick={handleAddNotification}
              >
                Publish Notification
              </button>

            </div>

          </div>
        )}


        {/* NOTIFICATION LIST */}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            marginTop: "25px"
          }}
        >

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
                boxShadow: "0 4px 14px rgba(0,0,0,0.05)"
              }}
            >

              <div
                style={{
                  display: "flex",
                  gap: "15px",
                  flex: 1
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
                    flexShrink: 0
                  }}
                >
                  <Bell size={21} />
                </div>


                <div>

                  <h3
                    style={{
                      margin: "0 0 6px"
                    }}
                  >
                    {notification.title}
                  </h3>


                  <p
                    style={{
                      margin: "0 0 10px",
                      color: "#666",
                      lineHeight: "1.5"
                    }}
                  >
                    {notification.message}
                  </p>


                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      flexWrap: "wrap",
                      alignItems: "center"
                    }}
                  >

                    <span className="status active-status">
                      {notification.audience}
                    </span>

                    <span
                      style={{
                        color: "#666",
                        fontSize: "14px"
                      }}
                    >
                      {notification.type}
                    </span>

                    <span
                      style={{
                        color: "#999",
                        fontSize: "13px"
                      }}
                    >
                      {notification.date}
                    </span>

                  </div>

                </div>

              </div>


              <button
                title="Delete"
                onClick={() =>
                  handleDelete(notification.id)
                }
                style={{
                  border: "none",
                  background: "#fff1f2",
                  color: "#dc2626",
                  borderRadius: "8px",
                  padding: "9px",
                  cursor: "pointer"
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

        </div>


        {/* FOOTER */}

        <div className="table-footer">

          <span>
            {notifications.length} notifications
          </span>

        </div>

      </div>

    </Layout>
  );
}

export default Notifications;