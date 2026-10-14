import { useState } from "react";
import Layout from "../../components/Layout";
import {
  Bell,
  CheckCircle,
  Trash2
} from "lucide-react";

function TeacherNotifications() {

  const [notifications, setNotifications] = useState([
    {
      id: "TN001",
      title: "Attendance Reminder",
      message:
        "Please make sure today's attendance is updated for all your classes.",
      type: "Attendance",
      date: "18 Sep 2026",
      read: false
    },
    {
      id: "TN002",
      title: "Assignment Review",
      message:
        "12 student assignments are waiting for your review.",
      type: "Assignment",
      date: "18 Sep 2026",
      read: false
    },
    {
      id: "TN003",
      title: "Faculty Meeting",
      message:
        "A faculty meeting is scheduled for tomorrow at 11:00 AM.",
      type: "General",
      date: "17 Sep 2026",
      read: true
    },
    {
      id: "TN004",
      title: "Performance Update",
      message:
        "Please update the marks for the latest assessment.",
      type: "Performance",
      date: "16 Sep 2026",
      read: true
    }
  ]);


  const markAsRead = (id) => {

    setNotifications(
      notifications.map((notification) =>
        notification.id === id
          ? {
              ...notification,
              read: true
            }
          : notification
      )
    );
  };


  const deleteNotification = (id) => {

    setNotifications(
      notifications.filter(
        (notification) => notification.id !== id
      )
    );
  };


  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;


  return (
    <Layout role="teacher">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>Notifications</h1>

            <p>
              View important updates and notifications.
            </p>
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


        {/* NOTIFICATIONS */}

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
                  : "0 5px 18px rgba(79,70,229,0.08)"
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
                    width: "46px",
                    height: "46px",
                    borderRadius: "12px",
                    background: notification.read
                      ? "#f3f4f6"
                      : "#eef2ff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0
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
                      flexWrap: "wrap"
                    }}
                  >

                    <h3 style={{ margin: 0 }}>
                      {notification.title}
                    </h3>

                    {!notification.read && (
                      <span
                        className="status active-status"
                      >
                        New
                      </span>
                    )}

                  </div>


                  <p
                    style={{
                      margin: "8px 0",
                      color: "#666",
                      lineHeight: "1.5"
                    }}
                  >
                    {notification.message}
                  </p>


                  <div
                    style={{
                      display: "flex",
                      gap: "15px",
                      color: "#888",
                      fontSize: "13px"
                    }}
                  >

                    <span>
                      {notification.type}
                    </span>

                    <span>
                      {notification.date}
                    </span>

                  </div>

                </div>

              </div>


              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  alignItems: "flex-start"
                }}
              >

                {!notification.read && (

                  <button
                    title="Mark as read"
                    onClick={() =>
                      markAsRead(notification.id)
                    }
                    style={{
                      border: "none",
                      background: "#ecfdf3",
                      color: "#15803d",
                      borderRadius: "8px",
                      padding: "9px",
                      cursor: "pointer"
                    }}
                  >
                    <CheckCircle size={17} />
                  </button>

                )}


                <button
                  title="Delete"
                  onClick={() =>
                    deleteNotification(notification.id)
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

            </div>

          ))}


          {notifications.length === 0 && (

            <div className="no-results">
              No notifications available.
            </div>

          )}

        </div>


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

export default TeacherNotifications;