function PerformanceDetails({ record, onClose, getPercentage, getGrade }) {
  const hasSemester = record.semester !== undefined;
  const percentage = getPercentage(record.marks, record.totalMarks);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999
      }}
    >
      <div
        style={{
          width: hasSemester ? "440px" : "420px",
          background: "white",
          borderRadius: "14px",
          padding: "25px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.25)"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            ...(hasSemester ? { alignItems: "center" } : {})
          }}
        >
          <h2>Performance Details</h2>
          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "transparent",
              fontSize: "28px",
              cursor: "pointer"
            }}
          >
            &times;
          </button>
        </div>

        <h3>{record.studentName}</h3>
        <p style={hasSemester ? undefined : { color: "#666" }}>
          {record.studentId}
        </p>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            marginTop: "20px"
          }}
        >
          <div><strong>Course:</strong>{" "}{record.course}</div>
          {hasSemester && <div><strong>Semester:</strong>{" "}{record.semester}</div>}
          <div><strong>Marks:</strong>{" "}{record.marks} / {record.totalMarks}</div>
          <div><strong>Percentage:</strong>{" "}{percentage}%</div>
          <div><strong>Grade:</strong>{" "}{getGrade(percentage)}</div>
        </div>

        <button
          onClick={onClose}
          style={{
            width: "100%",
            marginTop: "25px",
            padding: "10px",
            border: "none",
            borderRadius: "7px",
            background: "#111827",
            color: "white",
            cursor: "pointer"
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default PerformanceDetails;
