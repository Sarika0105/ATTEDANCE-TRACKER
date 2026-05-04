import { format } from "date-fns";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { attendanceStatsForDate, deleteAttendance, listAttendance, exportAttendanceToExcel } from "../storage";
import { Link } from "react-router-dom";
import { ALL_GROUPS, GROUP_LABELS } from "../types";

export default function Analysis() {
    const navigate = useNavigate();
    const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
    const overall = useMemo(() => attendanceStatsForDate(date), [date]);
    const perGroup = useMemo(() => ALL_GROUPS.map(g => ({ group: g, ...attendanceStatsForDate(date, g) })), [date]);
    const records = useMemo(() => listAttendance({ date }), [date]);

    return (
        <div className="container">
            <div className="header">
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <button className="outline" onClick={() => navigate("/")} style={{ padding: "8px 12px" }}>← Back</button>
                    <h2 style={{ margin: 0 }}>Analysis</h2>
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <label>Date: <input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
                    <button 
                        className="primary" 
                        onClick={() => exportAttendanceToExcel(date)}
                        style={{ padding: "8px 16px" }}
                    >
                        📊 Download Excel (Date)
                    </button>
                    <button 
                        className="outline" 
                        onClick={() => exportAttendanceToExcel()}
                        style={{ padding: "8px 16px" }}
                    >
                        📊 Download All Data
                    </button>
                </div>
            </div>
            <section style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <Card title="Total" value={overall.total} color="#6366f1" />
                <Card title="Present" value={overall.present} color="#22c55e" />
                <Card title="Absent" value={overall.absent} color="#ef4444" />
                <Card title="Rate" value={`${overall.rate}%`} color="#06b6d4" />
            </section>
            <h3 style={{ marginTop: 16 }}>By Group</h3>
            <div className="grid grid-auto">
                {perGroup.map(g => (
                    <div key={g.group} className="card">
                        <strong>{GROUP_LABELS[g.group]}</strong>
                        <div style={{ display: "flex", gap: 8, marginTop: 8 }} className="subtle">
                            <span>Present: {g.present}</span>
                            <span>Absent: {g.absent}</span>
                            <span>Rate: {g.rate}%</span>
                        </div>
                    </div>
                ))}
            </div>

            <h3 style={{ marginTop: 16 }}>Records</h3>
            <table className="card" style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                    <tr>
                        <th style={{ textAlign: "left" }}>Group</th>
                        <th>Date</th>
                        <th>Entries</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {records.map(r => (
                        <tr key={r.id}>
                            <td>{GROUP_LABELS[r.group]}</td>
                            <td>{r.date}</td>
                            <td>{r.entries.length}</td>
                            <td style={{ display: 'flex', gap: 8 }}>
                                <Link className="outline" to={`/attendance/${r.group}`} onClick={() => { /* carry date via hash */ window.location.hash = `date=${r.date}`; }}>
                                    Edit
                                </Link>
                                <button className="danger" onClick={() => { if (confirm('Delete this record?')) { deleteAttendance(r.id); alert('Deleted'); } }}>
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                    {records.length === 0 && <tr><td colSpan={4} style={{ color: "#6b7280" }}>No records</td></tr>}
                </tbody>
            </table>
        </div>
    );
}

function Card({ title, value, color }: { title: string; value: string | number; color: string }) {
    return (
        <div className="card" style={{ minWidth: 160, borderTop: `4px solid ${color}` }}>
            <div className="subtle">{title}</div>
            <div style={{ fontSize: 24, fontWeight: 600 }}>{value}</div>
        </div>
    );
}


