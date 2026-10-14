import { useState, useEffect } from "react";
import {
ClipboardCheck,
CheckCircle,
XCircle,
Save,
CalendarDays
} from "lucide-react";

const API_URL = "http://localhost:5000/api/attendance";
const STUDENTS_URL = `${API_URL}/students`;

const departmentCodes = {
"Computer Science": "CSE",
"Information Technology": "IT",
"Mechanical": "ME",
"Electronics": "ECE"
};

function AttendancePage({
role,
description,
initialStudents,
filters,
extraColumns = [],
getSaveMessage,
getFooterLabel
}) {
const [filterValues, setFilterValues] = useState(
() => Object.fromEntries(filters.map(({ key, value }) => [key, value]))
);

// const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

const [date, setDate] = useState(
  () => localStorage.getItem("attendanceSelectedDate") ||
       new Date().toISOString().split("T")[0]
);

const [saved, setSaved] = useState(false);
const [students, setStudents] = useState([]);
const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);

// Load real students and their saved attendance.
useEffect(() => {
let cancelled = false;


async function loadAttendance() {
  setLoading(true);
  setSaved(false);

  try {
    const studentParams = new URLSearchParams();

    const selectedDepartment = filterValues.department;
    const selectedSemester = filterValues.semester;

if (
  selectedDepartment &&
  !selectedDepartment.toLowerCase().includes("all")
) {
  studentParams.set(
    "department",
    departmentCodes[selectedDepartment] || selectedDepartment
  );
}

if (
  selectedSemester &&
  !selectedSemester.toLowerCase().includes("all")
) {
  const semesterNumber = parseInt(selectedSemester, 10);

  if (!Number.isNaN(semesterNumber)) {
    studentParams.set("semester", String(semesterNumber));
  }
}

    const attendanceParams = new URLSearchParams({ date });

    Object.entries(filterValues).forEach(([key, value]) => {
      if (value) attendanceParams.set(key, value);
    });

    const [studentResponse, attendanceResponse] = await Promise.all([
      fetch(`${STUDENTS_URL}?${studentParams.toString()}`),
      fetch(`${API_URL}?${attendanceParams.toString()}`)
    ]);

    const studentData = await studentResponse.json();
    const attendanceData = await attendanceResponse.json();

    if (!studentResponse.ok) {
      throw new Error(
        studentData.message || "Failed to load students"
      );
    }

    if (!attendanceResponse.ok) {
      throw new Error(
        attendanceData.message || "Failed to load attendance"
      );
    }

    if (!Array.isArray(studentData) || !Array.isArray(attendanceData)) {
      throw new Error("The server returned an unexpected response");
    }

    if (cancelled) return;

    // Match saved attendance to real students using their student IDs.
    const attendanceById = new Map(
      attendanceData.map((record) => [
        record.studentId,
        record.present
      ])
    );

    const realStudents = studentData.map((student) => ({
      id: student.id,
      name: student.name,
      department: student.department,
      semester: student.semester,
      present: attendanceById.has(student.id)
        ? attendanceById.get(student.id)
        : false
    }));

    setStudents(realStudents);
  } catch (error) {
    if (!cancelled) {
      console.error("Error loading attendance:", error);
      setStudents([]);
      alert(
        error.message ||
          "Could not load students or attendance from MongoDB."
      );
    }
  } finally {
    if (!cancelled) setLoading(false);
  }
}

loadAttendance();

return () => {
  cancelled = true;
};


}, [
date,
filterValues.department,
filterValues.semester,
filterValues.course
]);

const updateFilter = (key, value) => {
setFilterValues((previous) => ({
...previous,
[key]: value
}));
setSaved(false);
};

const toggleAttendance = (id) => {
setStudents((previous) =>
previous.map((student) =>
student.id === id
? { ...student, present: !student.present }
: student
)
);
setSaved(false);
};

const markAllPresent = () => {
setStudents((previous) =>
previous.map((student) => ({ ...student, present: true }))
);
setSaved(false);
};

const markAllAbsent = () => {
setStudents((previous) =>
previous.map((student) => ({ ...student, present: false }))
);
setSaved(false);
};

// Save attendance to MongoDB.
const saveAttendance = async () => {
if (students.length === 0) {
alert("There are no students to save.");
return;
}


setSaving(true);

try {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      date,
      department: filterValues.department || "",
      semester: filterValues.semester || "",
      course: filterValues.course || "",
      students: students.map((student) => ({
        id: student.id,
        name: student.name,
        present: student.present
      }))
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Failed to save attendance"
    );
  }

 localStorage.setItem("attendanceSelectedDate", date);
setSaved(true);

// Notify the dashboard that attendance has been updated.

window.dispatchEvent(
  new CustomEvent("attendanceUpdated", {
    detail: { date }
  })
);

alert(getSaveMessage(date, filterValues));
} catch (error) {
  console.error("Error saving attendance:", error);
  setSaved(false);
  alert(error.message || "Could not save attendance.");
} finally {
  setSaving(false);
}


};

const presentCount = students.filter(
(student) => student.present
).length;

const absentCount = students.length - presentCount;

const attendancePercentage = students.length
? Math.round((presentCount / students.length) * 100)
: 0;

return ( <div className="students-page"> <div className="page-header"> <div> <h1>Attendance</h1> <p>{description}</p> </div> </div>


  <div className="filters">
    {filters.map(({ key, options }) => (
      <select
        key={key}
        value={filterValues[key]}
        onChange={(e) => updateFilter(key, e.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    ))}

    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <CalendarDays size={18} />
     

<input
  type="date"
  value={date}
  onChange={(e) => {
    const selectedDate = e.target.value;

    setDate(selectedDate);

    localStorage.setItem("attendanceSelectedDate", selectedDate);

    window.dispatchEvent(
      new CustomEvent("attendanceDateChanged", {
        detail: { date: selectedDate }
      })
    );
  }}
/>
    </div>
  </div>

  <div
    style={{
      display: "flex",
      gap: "12px",
      flexWrap: "wrap",
      marginBottom: "20px"
    }}
  >
    <button
      className="add-btn"
      onClick={markAllPresent}
      disabled={loading || saving || students.length === 0}
    >
      <CheckCircle size={18} />
      Mark All Present
    </button>

    <button
      onClick={markAllAbsent}
      disabled={loading || saving || students.length === 0}
      style={{
        padding: "10px 16px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        background: "white",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "8px"
      }}
    >
      <XCircle size={18} />
      Mark All Absent
    </button>

    <button
      onClick={saveAttendance}
      disabled={loading || saving || students.length === 0}
      style={{
        padding: "10px 16px",
        border: "none",
        borderRadius: "8px",
        background: "#111827",
        color: "white",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "8px"
      }}
    >
      <Save size={18} />
      {saving ? "Saving..." : "Save Attendance"}
    </button>
  </div>

  {saved && (
    <div
      style={{
        padding: "12px 16px",
        marginBottom: "20px",
        borderRadius: "8px",
        background: "#ecfdf3",
        color: "#15803d",
        border: "1px solid #bbf7d0",
        fontWeight: "500"
      }}
    >
      ✓ Attendance saved successfully for {date}
    </div>
  )}

  <div className="dashboard-cards">
    <div className="card">
      <ClipboardCheck size={25} />
      <div>
        <h3>Total Students</h3>
        <h2>{students.length}</h2>
      </div>
    </div>

    <div className="card">
      <CheckCircle size={25} />
      <div>
        <h3>Present</h3>
        <h2>{presentCount}</h2>
      </div>
    </div>

    <div className="card">
      <XCircle size={25} />
      <div>
        <h3>Absent</h3>
        <h2>{absentCount}</h2>
      </div>
    </div>

    <div className="card">
      <ClipboardCheck size={25} />
      <div>
        <h3>Attendance</h3>
        <h2>{attendancePercentage}%</h2>
      </div>
    </div>
  </div>

  <div className="table-container">
    <table>
      <thead>
        <tr>
          <th>Student ID</th>
          <th>Student Name</th>

          {extraColumns.map((column) => (
            <th key={column.key}>{column.heading}</th>
          ))}

          <th>{role === "admin" ? "Attendance" : "Status"}</th>
          <th>Action</th>
        </tr>
      </thead>

      <tbody>
        {!loading &&
          students.map((student) => (
            <tr key={student.id}>
              <td>
                <strong>{student.id}</strong>
              </td>
              <td>{student.name}</td>

              {extraColumns.map((column) => (
                <td key={column.key}>
                  {column.value(student, filterValues)}
                </td>
              ))}

              <td>
                <span
                  className={
                    student.present
                      ? "status active-status"
                      : "status inactive-status"
                  }
                >
                  {student.present ? "Present" : "Absent"}
                </span>
              </td>

              <td>
                <button
                  className="add-btn"
                  disabled={saving}
                  onClick={() => toggleAttendance(student.id)}
                >
                  {student.present ? "Mark Absent" : "Mark Present"}
                </button>
              </td>
            </tr>
          ))}
      </tbody>
    </table>

    {loading && (
      <div className="no-results">Loading attendance...</div>
    )}

    {!loading && students.length === 0 && (
      <div className="no-results">
        No students found for the selected filters.
      </div>
    )}
  </div>

  <div className="table-footer">
    <span>{getFooterLabel(date, filterValues)}</span>
    <span>
      {presentCount} Present / {absentCount} Absent
    </span>
  </div>
</div>


);
}

export default AttendancePage;
