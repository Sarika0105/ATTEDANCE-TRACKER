import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { deleteStudent } from "../App";
import { addStudent as addStudentSupabase, getStudents } from "../App";
import { ALL_GROUPS, GROUP_LABELS, type GroupKey } from "../types";

export default function Students() {
    const navigate = useNavigate();
    const [group, setGroup] = useState<GroupKey>("digital_marketing");
    const [idNumber, setIdNumber] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [students, setStudents] = useState<any[]>([]);

    // Fetch students from Supabase
    useEffect(() => {
        async function fetchStudents() {
            const { data, error } = await getStudents();
            if (!error && data) {
                setStudents(data.filter((s: any) => s.group === group));
            }
        }
        fetchStudents();
    }, [group]);

    async function onAdd(e: FormEvent) {
        e.preventDefault();
        await addStudentSupabase({
            name,
            email,
            group,
            idNumber
        });
        setName("");
        setEmail("");
        setIdNumber("");
        // Refresh students list
        const { data, error } = await getStudents();
        if (!error && data) {
            setStudents(data.filter((s: any) => s.group === group));
        }
    }

    return (
        <div className="container">
            <div className="header">
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <button className="outline" onClick={() => navigate("/")} style={{ padding: "8px 12px" }}>← Back</button>
                    <h2 style={{ margin: 0 }}>Students</h2>
                </div>
                <div>
                    <button className="primary" onClick={() => navigate("/student-report")} style={{ padding: "8px 16px" }}>
                        📊 Individual Reports
                    </button>
                </div>
            </div>
            <div className="card" style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <label>
                    Group:
                    <select value={group} onChange={e => setGroup(e.target.value as GroupKey)}>
                        {ALL_GROUPS.map(g => (
                            <option key={g} value={g}>{GROUP_LABELS[g]}</option>
                        ))}
                    </select>
                </label>
            </div>

            <form onSubmit={onAdd} className="card" style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input placeholder="ID Number" value={idNumber} onChange={e => setIdNumber(e.target.value)} required />
                <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
                <input placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                <button type="submit">Add</button>
            </form>

            <table className="card" style={{ width: "100%", marginTop: 16, borderCollapse: "collapse" }}>
                <thead>
                    <tr>
                        <th style={{ textAlign: "left" }}>ID</th>
                        <th style={{ textAlign: "left" }}>Name</th>
                        <th style={{ textAlign: "left" }}>Email</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {students.map(s => (
                        <tr key={s.id}>
                            <td>{s.idNumber}</td>
                            <td>{s.name}</td>
                            <td>{s.email}</td>
                            <td style={{ display: "flex", gap: 8 }}>
                                <button
                                    className="outline"
                                    onClick={() => navigate(`/student-report?student=${s.id}`)}
                                    style={{ padding: "4px 8px", fontSize: 12 }}
                                >
                                    📊 Report
                                </button>
                                <button className="danger" onClick={async () => {
                                    await deleteStudent(s.id);
                                    const { data, error } = await getStudents();
                                    if (!error && data) {
                                        setStudents(data.filter((stu: any) => stu.group === group));
                                    }
                                }}>Delete</button>
                            </td>
                        </tr>
                    ))}
                    {students.length === 0 && (
                        <tr><td colSpan={3} style={{ color: "#6b7280" }}>No students in this group</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}


