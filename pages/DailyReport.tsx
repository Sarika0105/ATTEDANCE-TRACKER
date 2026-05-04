import { format } from "date-fns";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDailyReportData, exportDailyReportToExcel } from "../storage";
import { GROUP_ICONS, type GroupKey } from "../types";

export default function DailyReport() {
    const navigate = useNavigate();
    const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));

    const reportData = useMemo(() => getDailyReportData(date), [date]);

    return (
        <div className="container">
            <div className="header">
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <button className="outline" onClick={() => navigate("/")} style={{ padding: "8px 12px" }}>
                        ← Back to Dashboard
                    </button>
                    <h2 style={{ margin: 0 }}>📊 Daily Report - All Departments</h2>
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <label>
                        Date:
                        <input
                            type="date"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                        />
                    </label>
                    <button
                        className="primary"
                        onClick={() => exportDailyReportToExcel(date)}
                        style={{ padding: "8px 16px" }}
                    >
                        📊 Download Excel Report
                    </button>
                </div>
            </div>

            {/* Overall Summary */}
            <div className="card" style={{ marginTop: 16 }}>
                <h3 style={{ margin: "0 0 16px 0" }}>📈 Overall Summary - {format(new Date(date), "MMM dd, yyyy")}</h3>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <StatCard
                        title="Total Students"
                        value={reportData.overall.totalStudents}
                        color="#6366f1"
                        icon="👥"
                    />
                    <StatCard
                        title="Present"
                        value={reportData.overall.present}
                        color="#22c55e"
                        icon="✅"
                    />
                    <StatCard
                        title="Absent"
                        value={reportData.overall.absent}
                        color="#ef4444"
                        icon="❌"
                    />
                    <StatCard
                        title="Attendance Rate"
                        value={`${reportData.overall.attendanceRate}%`}
                        color="#06b6d4"
                        icon="📊"
                    />
                </div>
            </div>

            {/* Department Breakdown */}
            <div className="card" style={{ marginTop: 16 }}>
                <h3 style={{ margin: "0 0 16px 0" }}>🏢 Department Breakdown</h3>
                <div className="grid grid-auto">
                    {reportData.departments.map(dept => (
                        <DepartmentCard key={dept.group} department={dept} />
                    ))}
                </div>
            </div>

            {/* Detailed Table */}
            <div className="card" style={{ marginTop: 16 }}>
                <h3 style={{ margin: "0 0 16px 0" }}>📋 Detailed Attendance Records</h3>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                            <th style={{ textAlign: "left", padding: "8px 0" }}>Department</th>
                            <th style={{ textAlign: "left", padding: "8px 0" }}>Total Students</th>
                            <th style={{ textAlign: "left", padding: "8px 0" }}>Present</th>
                            <th style={{ textAlign: "left", padding: "8px 0" }}>Absent</th>
                            <th style={{ textAlign: "left", padding: "8px 0" }}>Attendance Rate</th>
                            <th style={{ textAlign: "left", padding: "8px 0" }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reportData.departments.map(dept => (
                            <tr key={dept.group} style={{ borderBottom: "1px solid #f3f4f6" }}>
                                <td style={{ padding: "8px 0", display: "flex", alignItems: "center", gap: 8 }}>
                                    <span style={{ fontSize: 16 }}>{GROUP_ICONS[dept.group]}</span>
                                    {dept.groupName}
                                </td>
                                <td style={{ padding: "8px 0" }}>{dept.totalStudents}</td>
                                <td style={{ padding: "8px 0", color: "#22c55e", fontWeight: 500 }}>
                                    {dept.present}
                                </td>
                                <td style={{ padding: "8px 0", color: "#ef4444", fontWeight: 500 }}>
                                    {dept.absent}
                                </td>
                                <td style={{ padding: "8px 0" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                        <div
                                            style={{
                                                width: 60,
                                                height: 8,
                                                backgroundColor: "#e5e7eb",
                                                borderRadius: 4,
                                                overflow: "hidden"
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: `${dept.attendanceRate}%`,
                                                    height: "100%",
                                                    backgroundColor: dept.attendanceRate >= 80 ? "#22c55e" : dept.attendanceRate >= 60 ? "#f59e0b" : "#ef4444",
                                                    transition: "width 0.3s ease"
                                                }}
                                            />
                                        </div>
                                        <span style={{ fontWeight: 500 }}>{dept.attendanceRate}%</span>
                                    </div>
                                </td>
                                <td style={{ padding: "8px 0" }}>
                                    <span
                                        style={{
                                            padding: "4px 8px",
                                            borderRadius: 4,
                                            fontSize: 12,
                                            fontWeight: 500,
                                            backgroundColor: dept.attendanceRate >= 80 ? "#dcfce7" : dept.attendanceRate >= 60 ? "#fef3c7" : "#fee2e2",
                                            color: dept.attendanceRate >= 80 ? "#166534" : dept.attendanceRate >= 60 ? "#92400e" : "#991b1b"
                                        }}
                                    >
                                        {dept.attendanceRate >= 80 ? "EXCELLENT" : dept.attendanceRate >= 60 ? "GOOD" : "NEEDS ATTENTION"}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Summary Insights */}
            <div className="card" style={{ marginTop: 16 }}>
                <h3 style={{ margin: "0 0 16px 0" }}>💡 Summary Insights</h3>
                <div style={{ lineHeight: 1.6 }}>
                    <p>
                        <strong>Overall Performance:</strong> On {format(new Date(date), "MMM dd, yyyy")},
                        {reportData.overall.totalStudents} students were expected across all departments.
                        {reportData.overall.present} students were present ({reportData.overall.attendanceRate}% attendance rate).
                    </p>

                    {reportData.departments.filter(d => d.attendanceRate >= 90).length > 0 && (
                        <p style={{ color: "#22c55e", fontWeight: 500 }}>
                            ✅ <strong>Excellent Performance:</strong> {reportData.departments.filter(d => d.attendanceRate >= 90).map(d => d.groupName).join(", ")}
                            {reportData.departments.filter(d => d.attendanceRate >= 90).length === 1 ? " has" : " have"}
                            maintained excellent attendance rates (90%+).
                        </p>
                    )}

                    {reportData.departments.filter(d => d.attendanceRate < 60).length > 0 && (
                        <p style={{ color: "#ef4444", fontWeight: 500 }}>
                            ⚠️ <strong>Attention Needed:</strong> {reportData.departments.filter(d => d.attendanceRate < 60).map(d => d.groupName).join(", ")}
                            {reportData.departments.filter(d => d.attendanceRate < 60).length === 1 ? " has" : " have"}
                            low attendance rates (&lt;60%). Consider reaching out to these departments.
                        </p>
                    )}

                    <p>
                        <strong>Best Performing Department:</strong> {
                            reportData.departments.reduce((best, current) =>
                                current.attendanceRate > best.attendanceRate ? current : best
                            ).groupName
                        } with {Math.max(...reportData.departments.map(d => d.attendanceRate))}% attendance rate.
                    </p>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, color, icon }: { title: string; value: string | number; color: string; icon: string }) {
    return (
        <div className="card" style={{ minWidth: 160, borderTop: `4px solid ${color}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 20 }}>{icon}</span>
                <div className="subtle">{title}</div>
            </div>
            <div style={{ fontSize: 24, fontWeight: 600 }}>{value}</div>
        </div>
    );
}

function DepartmentCard({ department }: { department: { groupName: string; totalStudents: number; present: number; absent: number; attendanceRate: number; group: GroupKey } }) {
    const { groupName, totalStudents, present, absent, attendanceRate, group } = department;

    return (
        <div className="card" style={{ position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 24 }}>{GROUP_ICONS[group]}</span>
                <h4 style={{ margin: 0, fontSize: 18 }}>{groupName}</h4>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
                <div>
                    <div className="subtle" style={{ fontSize: 12 }}>Total Students</div>
                    <div style={{ fontWeight: 600 }}>{totalStudents}</div>
                </div>
                <div>
                    <div className="subtle" style={{ fontSize: 12 }}>Attendance Rate</div>
                    <div style={{ fontWeight: 600, color: attendanceRate >= 80 ? "#22c55e" : attendanceRate >= 60 ? "#f59e0b" : "#ef4444" }}>
                        {attendanceRate}%
                    </div>
                </div>
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <div style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ color: "#22c55e", fontWeight: 600, fontSize: 18 }}>{present}</div>
                    <div className="subtle" style={{ fontSize: 12 }}>Present</div>
                </div>
                <div style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ color: "#ef4444", fontWeight: 600, fontSize: 18 }}>{absent}</div>
                    <div className="subtle" style={{ fontSize: 12 }}>Absent</div>
                </div>
            </div>

            {/* Progress bar */}
            <div
                style={{
                    width: "100%",
                    height: 6,
                    backgroundColor: "#e5e7eb",
                    borderRadius: 3,
                    overflow: "hidden"
                }}
            >
                <div
                    style={{
                        width: `${attendanceRate}%`,
                        height: "100%",
                        backgroundColor: attendanceRate >= 80 ? "#22c55e" : attendanceRate >= 60 ? "#f59e0b" : "#ef4444",
                        transition: "width 0.3s ease"
                    }}
                />
            </div>
        </div>
    );
}
