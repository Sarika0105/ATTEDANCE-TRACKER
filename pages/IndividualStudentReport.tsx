import { format, subDays } from "date-fns";
import { useMemo, useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getStudentById, getStudentStats, listStudents, exportStudentReportToExcel } from "../storage";
import { ALL_GROUPS, GROUP_LABELS, type GroupKey } from "../types";

export default function IndividualStudentReport() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [selectedStudentId, setSelectedStudentId] = useState<string>("");
    const [startDate, setStartDate] = useState(format(subDays(new Date(), 30), "yyyy-MM-dd"));
    const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));
    const [groupFilter, setGroupFilter] = useState<GroupKey | "">("");

    // Handle URL parameter for pre-selecting a student
    useEffect(() => {
        const studentParam = searchParams.get("student");
        if (studentParam) {
            setSelectedStudentId(studentParam);
        }
    }, [searchParams]);

    const students = useMemo(() => {
        const allStudents = listStudents();
        return groupFilter ? allStudents.filter(s => s.group === groupFilter) : allStudents;
    }, [groupFilter]);

    const selectedStudent = useMemo(() =>
        selectedStudentId ? getStudentById(selectedStudentId) : null,
        [selectedStudentId]
    );

    const stats = useMemo(() =>
        selectedStudentId ? getStudentStats(selectedStudentId, startDate, endDate) : null,
        [selectedStudentId, startDate, endDate]
    );

    const recentEntries = useMemo(() =>
        stats?.entries.slice(0, 10) || [],
        [stats]
    );

    return (
        <div className="container">
            <div className="header">
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <button className="outline" onClick={() => navigate("/students")} style={{ padding: "8px 12px" }}>
                        ← Back to Students
                    </button>
                    <h2 style={{ margin: 0 }}>Individual Student Report</h2>
                </div>
                {selectedStudent && (
                    <div>
                        <button
                            className="primary"
                            onClick={() => exportStudentReportToExcel(selectedStudentId, startDate, endDate)}
                            style={{ padding: "8px 16px" }}
                        >
                            📊 Download Excel Report
                        </button>
                    </div>
                )}
            </div>

            {/* Filters */}
            <div className="card" style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <label>
                    Group:
                    <select value={groupFilter} onChange={e => setGroupFilter(e.target.value as GroupKey | "")}>
                        <option value="">All Groups</option>
                        {ALL_GROUPS.map(g => (
                            <option key={g} value={g}>{GROUP_LABELS[g]}</option>
                        ))}
                    </select>
                </label>

                <label>
                    Student:
                    <select value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)}>
                        <option value="">Select a student</option>
                        {students.map(s => (
                            <option key={s.id} value={s.id}>
                                {s.idNumber} - {s.name} ({GROUP_LABELS[s.group]})
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Start Date:
                    <input
                        type="date"
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                    />
                </label>

                <label>
                    End Date:
                    <input
                        type="date"
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                    />
                </label>
            </div>

            {selectedStudent && stats && (
                <>
                    {/* Student Info */}
                    <div className="card" style={{ marginTop: 16 }}>
                        <h3 style={{ margin: "0 0 16px 0" }}>Student Information</h3>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                            <div>
                                <strong>Name:</strong> {selectedStudent.name}
                            </div>
                            <div>
                                <strong>ID Number:</strong> {selectedStudent.idNumber}
                            </div>
                            <div>
                                <strong>Email:</strong> {selectedStudent.email}
                            </div>
                            <div>
                                <strong>Group:</strong> {GROUP_LABELS[selectedStudent.group]}
                            </div>
                        </div>
                    </div>

                    {/* Statistics Cards */}
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 16 }}>
                        <StatCard title="Total Days" value={stats.total} color="#6366f1" />
                        <StatCard title="Present" value={stats.present} color="#22c55e" />
                        <StatCard title="Absent" value={stats.absent} color="#ef4444" />
                        <StatCard title="Attendance Rate" value={`${stats.rate}%`} color="#06b6d4" />
                    </div>

                    {/* Attendance Chart */}
                    <div className="card" style={{ marginTop: 16 }}>
                        <h3 style={{ margin: "0 0 16px 0" }}>Attendance Overview</h3>
                        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div style={{ width: 16, height: 16, backgroundColor: "#22c55e", borderRadius: 2 }}></div>
                                <span>Present ({stats.present})</span>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div style={{ width: 16, height: 16, backgroundColor: "#ef4444", borderRadius: 2 }}></div>
                                <span>Absent ({stats.absent})</span>
                            </div>
                        </div>
                        <div style={{ display: "flex", gap: 2, height: 40, alignItems: "end" }}>
                            {stats.entries.map((entry, index) => (
                                <div
                                    key={index}
                                    style={{
                                        width: "100%",
                                        height: entry.status === "present" ? "100%" : "30%",
                                        backgroundColor: entry.status === "present" ? "#22c55e" : "#ef4444",
                                        borderRadius: 2,
                                        minWidth: 4,
                                    }}
                                    title={`${(entry as any).date}: ${entry.status}`}
                                />
                            ))}
                        </div>
                        <div style={{ fontSize: 12, color: "#6b7280", marginTop: 8 }}>
                            Each bar represents one day. Green = Present, Red = Absent
                        </div>
                    </div>

                    {/* Recent Entries Table */}
                    <div className="card" style={{ marginTop: 16 }}>
                        <h3 style={{ margin: "0 0 16px 0" }}>Recent Attendance Records</h3>
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <thead>
                                <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                                    <th style={{ textAlign: "left", padding: "8px 0" }}>Date</th>
                                    <th style={{ textAlign: "left", padding: "8px 0" }}>Status</th>
                                    <th style={{ textAlign: "left", padding: "8px 0" }}>In Time</th>
                                    <th style={{ textAlign: "left", padding: "8px 0" }}>Out Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentEntries.map((entry, index) => (
                                    <tr key={index} style={{ borderBottom: "1px solid #f3f4f6" }}>
                                        <td style={{ padding: "8px 0" }}>
                                            {format(new Date((entry as any).date), "MMM dd, yyyy")}
                                        </td>
                                        <td style={{ padding: "8px 0" }}>
                                            <span
                                                style={{
                                                    padding: "4px 8px",
                                                    borderRadius: 4,
                                                    fontSize: 12,
                                                    fontWeight: 500,
                                                    backgroundColor: entry.status === "present" ? "#dcfce7" : "#fee2e2",
                                                    color: entry.status === "present" ? "#166534" : "#991b1b"
                                                }}
                                            >
                                                {entry.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td style={{ padding: "8px 0" }}>
                                            {entry.inTime || "N/A"}
                                        </td>
                                        <td style={{ padding: "8px 0" }}>
                                            {entry.outTime || "N/A"}
                                        </td>
                                    </tr>
                                ))}
                                {recentEntries.length === 0 && (
                                    <tr>
                                        <td colSpan={4} style={{ padding: "16px 0", textAlign: "center", color: "#6b7280" }}>
                                            No attendance records found for the selected date range
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Summary */}
                    <div className="card" style={{ marginTop: 16 }}>
                        <h3 style={{ margin: "0 0 16px 0" }}>Summary</h3>
                        <div style={{ lineHeight: 1.6 }}>
                            <p>
                                <strong>{selectedStudent.name}</strong> has attended <strong>{stats.present}</strong> out of <strong>{stats.total}</strong> days
                                ({stats.rate}% attendance rate) from {format(new Date(startDate), "MMM dd, yyyy")} to {format(new Date(endDate), "MMM dd, yyyy")}.
                            </p>
                            {stats.rate >= 90 && (
                                <p style={{ color: "#22c55e", fontWeight: 500 }}>
                                    ✅ Excellent attendance! This student has maintained a high attendance rate.
                                </p>
                            )}
                            {stats.rate >= 75 && stats.rate < 90 && (
                                <p style={{ color: "#f59e0b", fontWeight: 500 }}>
                                    ⚠️ Good attendance, but there's room for improvement.
                                </p>
                            )}
                            {stats.rate < 75 && (
                                <p style={{ color: "#ef4444", fontWeight: 500 }}>
                                    ❌ Low attendance rate. Consider reaching out to this student.
                                </p>
                            )}
                        </div>
                    </div>
                </>
            )}

            {!selectedStudent && (
                <div className="card" style={{ marginTop: 16, textAlign: "center", padding: "32px" }}>
                    <p style={{ color: "#6b7280", fontSize: 16 }}>
                        Please select a student to view their individual attendance report.
                    </p>
                </div>
            )}
        </div>
    );
}

function StatCard({ title, value, color }: { title: string; value: string | number; color: string }) {
    return (
        <div className="card" style={{ minWidth: 160, borderTop: `4px solid ${color}` }}>
            <div className="subtle">{title}</div>
            <div style={{ fontSize: 24, fontWeight: 600 }}>{value}</div>
        </div>
    );
}
