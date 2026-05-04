import { format } from "date-fns";
import { useEffect, useState } from "react";
import { Navigate, useParams, useNavigate } from "react-router-dom";
import { findAttendanceByKey } from "../storage";
import { addAttendance } from "../App";
import { GROUP_LABELS, type GroupKey } from "../types";
import { useAuth } from "../hooks/useAuth";
import { getStudents } from "../App";


export default function Attendance() {
    const { group } = useParams<{ group: GroupKey }>();
    const navigate = useNavigate();
    const teacher = useAuth(s => s.user); // Replace 'user' with the correct property name from AuthState
    const today = format(new Date(), "yyyy-MM-dd");
    const initialDate = (() => {
        const hash = window.location.hash;
        const m = /date=([0-9]{4}-[0-9]{2}-[0-9]{2})/.exec(hash);
        return m ? m[1] : today;
    })();
    const [date, setDate] = useState<string>(initialDate);
    const [students, setStudents] = useState<any[]>([]);

    useEffect(() => {
        async function fetchStudents() {
            if (!group) return;
            const { data, error } = await getStudents();
            if (error || !data) {
                setStudents([]);
            } else {
                setStudents((data as any[]).filter(s => s.group === group) || []);
            }
        }
        fetchStudents();
    }, [group]);
    const [entries, setEntries] = useState<Record<string, { status: "present" | "absent"; inTime?: string; outTime?: string }>>({});

    useEffect(() => {
        if (!teacher || !group) return;
        const existing = findAttendanceByKey(teacher.id, group, date);
        if (existing) {
            const loaded: typeof entries = {};
            existing.entries.forEach(e => { loaded[e.studentId] = { status: e.status, inTime: e.inTime ?? undefined, outTime: e.outTime ?? undefined }; });
            setEntries(loaded);
        } else {
            setEntries({});
        }
    }, [teacher?.id, group, date]);


    if (!group) return <Navigate to="/" replace />;

    // ...existing code...


    function setStatus(studentId: string, status: "present" | "absent") {
        setEntries(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], status, ...(status === "absent" ? { inTime: undefined, outTime: undefined } : {}) },
        }));
    }

    function setTime(studentId: string, key: "inTime" | "outTime", value: string) {
        setEntries(prev => ({ ...prev, [studentId]: { ...prev[studentId], [key]: value, status: prev[studentId]?.status ?? "present" } }));
    }

    function markAllPresent() {
        const next: typeof entries = {};
        students.forEach(s => { next[s.id] = { status: "present", inTime: "09:00", outTime: "17:00" }; });
        setEntries(next);
    }

    function onSave() {
        if (!teacher || !group) return;
        const toSave = students.map(s => ({
            studentId: s.id,
            status: entries[s.id]?.status ?? "absent",
            inTime: entries[s.id]?.status === "present" ? (entries[s.id]?.inTime ?? "09:00") : null,
            outTime: entries[s.id]?.status === "present" ? (entries[s.id]?.outTime ?? "17:00") : null,
        }));
        // saveAttendance({ teacherId: teacher.id, group, date, entries: toSave });
        toSave.forEach(async (entry) => {
            await addAttendance({
                student_id: parseInt(entry.studentId),
                date: date,
                status: entry.status,
                time: entry.status === "present" ? `${entry.inTime ?? "09:00"}-${entry.outTime ?? "17:00"}` : "",
            }).catch(err => {
                console.log(entry);
                console.log(err);
                console.error(err)
            })
        });
        console.log("Attendance saved");
    }

    return (
        <div className="container">
            <div className="header">
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <button className="outline" onClick={() => navigate("/")} style={{ padding: "8px 12px" }}>← Back</button>
                    <h2 style={{ margin: 0 }}>Attendance - {GROUP_LABELS[group]}</h2>
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <label>Date: <input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
                    <button className="success" onClick={markAllPresent}>Mark All Present</button>
                    <button onClick={onSave}>Save Attendance</button>
                </div>
            </div>
            <table className="card" style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                    <tr>
                        <th style={{ textAlign: "left" }}>Student</th>
                        <th>Status</th>
                        <th>In</th>
                        <th>Out</th>
                    </tr>
                </thead>
                <tbody>
                    {students.map(s => {
                        const e = entries[s.id];
                        const status = e?.status ?? "absent";
                        return (
                            <tr key={s.id}>
                                <td>{s.name}</td>
                                <td>
                                    <div style={{ display: "flex", gap: 8 }}>
                                        <button className={status === "present" ? "success" : "outline"} onClick={() => setStatus(s.id, "present")}>Present</button>
                                        <button className={status === "absent" ? "danger" : "outline"} onClick={() => setStatus(s.id, "absent")}>Absent</button>
                                    </div>
                                </td>
                                <td>
                                    <input type="time" disabled={status !== "present"} value={e?.inTime ?? ""} onChange={v => setTime(s.id, "inTime", v.target.value)} />
                                </td>
                                <td>
                                    <input type="time" disabled={status !== "present"} value={e?.outTime ?? ""} onChange={v => setTime(s.id, "outTime", v.target.value)} />
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}


