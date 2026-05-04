import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
    const navigate = useNavigate();
    const { user, initialize, login } = useAuth();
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
            await login(email, password);
            navigate("/", { replace: true });
        } catch (err: any) {
            setError(err?.message || "Login failed");
        }
    }

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="brand" style={{ marginBottom: 32, justifyContent: "center" }}>
                    <img src="/worklog-logo.svg" alt="WorkLog Synergy" className="logo" />
                    <div className="name">WorkLog Synergy</div>
                </div>
                <h2 style={{ marginTop: 0, textAlign: "center", fontSize: "32px", fontWeight: "700", color: "#1f2937", marginBottom: "8px" }}>Welcome Back</h2>
                <p style={{ textAlign: "center", color: "#6b7280", marginBottom: "40px", fontSize: "16px" }}>Sign in to your account to continue</p>
                <form onSubmit={onSubmit} className="login-form">
                    <div className="form-group">
                        <div className="input-with-icon">
                            <i className="fas fa-envelope"></i>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                                placeholder="Email"
                            />
                        </div>
                    </div>
                    <div className="form-group">
                        <div className="input-with-icon">
                            <i className="fas fa-lock"></i>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                placeholder="Password"
                            />
                        </div>
                    </div>
                    {error && <div className="error-message">{error}</div>}
                    <button type="submit" className="login-button">Sign In</button>
                </form>
                <div className="signup-link">
                    Don't have an account? <Link to="/signup">Sign up</Link>
                </div>
            </div>
        </div>
    );
}


