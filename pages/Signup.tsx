import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Signup() {
    const navigate = useNavigate();
    const { user, initialize, signup } = useAuth();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        initialize();
        // eslint-disable-next-line
    }, []);

    useEffect(() => {
        if (user) navigate("/", { replace: true });
    }, [user]);

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        try {
            // Pass username as user_metadata to signup
            await signup(email, password, { username });
            navigate("/", { replace: true });
        } catch (err: any) {
            setError(err?.message || "Signup failed");
        }
    }

    return (
        <div style={{ maxWidth: 480, margin: "64px auto", padding: 24 }}>
            <div className="card">
                <div className="brand" style={{ marginBottom: 8 }}>
                    <img src="/worklog-logo.svg" alt="WorkLog Synergy" className="logo" />
                    <div className="name">WorkLog Synergy</div>
                </div>
                <h2 style={{ marginTop: 0 }}>Create your account</h2>
                <form onSubmit={onSubmit}>
                    <div style={{ display: "grid", gap: 12 }}>
                        <div className="input-with-icon">
                            <i className="fas fa-user"></i>
                            <input placeholder="Username" type="text" value={username} onChange={e => setUsername(e.target.value)} required style={{ width: "100%" }} />
                        </div>
                        <div className="input-with-icon">
                            <i className="fas fa-envelope"></i>
                            <input placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: "100%" }} />
                        </div>
                        <div className="input-with-icon">
                            <i className="fas fa-lock"></i>
                            <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: "100%" }} />
                        </div>
                        {error && <div style={{ color: "#b91c1c" }}>{error}</div>}
                        <button type="submit">Sign Up</button>
                    </div>
                </form>
                <p style={{ marginTop: 12 }}>
                    Have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    );
}


