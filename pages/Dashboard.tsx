import { Link, useNavigate } from "react-router-dom";
import { ALL_GROUPS, GROUP_LABELS, GROUP_ICONS } from "../types";
import { useAuth } from "../hooks/useAuth";

export default function Dashboard() {
    const signout = useAuth(s => s.signout);
    const navigate = useNavigate();
    return (
        <div className="container">
            <header className="header">
                <div className="brand">
                    <img src="/worklog-logo.svg" alt="WorkLog Synergy" className="logo" />
                    <h2 style={{ margin: 0 }} className="name">WorkLog Synergy</h2>
                </div>
                <nav style={{ display: "flex", gap: 12 }}>
                    <Link to="/analysis" className="pill">📊 Analysis</Link>
                    <Link to="/students" className="pill">👥 Students</Link>
                    <Link to="/student-report" className="pill">📊 Individual Reports</Link>
                    <Link to="/daily-report" className="pill">📈 Daily Report</Link>
                    <button className="outline" onClick={() => navigate(-1)}>Back</button>
                    <button onClick={signout}>Logout</button>
                </nav>
            </header>
            <div className="grid grid-auto">
                {ALL_GROUPS.map(g => (
                    <Link key={g} to={`/attendance/${g}`} className="department-card" style={{ textDecoration: "none" }}>
                        <div className="department-icon">{GROUP_ICONS[g]}</div>
                        <h3 style={{ margin: "16px 0 8px 0", fontSize: "20px", fontWeight: "600" }}>{GROUP_LABELS[g]}</h3>
                        <p className="subtle" style={{ margin: 0, fontSize: "14px" }}>Take attendance for this department</p>
                        <div className="department-arrow">→</div>
                    </Link>
                ))}
            </div>
        </div>
    );
}


