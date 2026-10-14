import { useState } from "react";
import Layout from "../../components/Layout";
import {
  Bell,
  CheckCircle
} from "lucide-react";

function StudentNotifications() {

  const [notifications, setNotifications] = useState([
    {
      id: "SN001",
      title: "Mid Semester Exam",
      message:
        "Mid semester examinations will begin next week.",
      type: "Exam",
      date: "18 Sep 2026",
      read: false
    },
    {
      id: "SN002",
      title: "Assignment Submission",
      message:
        "Submit your DBMS assignment before Friday.",
      type: "Assignment",
      date: "18 Sep 2026",
      read: false
    },
    {
      id: "SN003",
      title: "Attendance Reminder",
      message:
        "Your attendance should remain above the required percentage.",
      type: "Attendance",
      date: "17 Sep 2026",
      read: true
    },
    {
      id: "SN004",
      title: "Course Update",
      message:
        "The Web Technologies class schedule has been updated.",
      type: "Course",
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

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  return (
    <Layout role="student">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>Notifications</h1>

            <p>
              View important academic updates and announcements.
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
                border: notification.read
                  ? "1px solid #e5e7eb"
                  : "1px solid #c7d2fe",
                borderRadius: "14px",
                padding: "20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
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
                      <span className="status active-status">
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
                  <CheckCircle size={18} />
                </button>

              )}

            </div>

          ))}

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

export default StudentNotifications;