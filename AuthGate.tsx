import { useEffect } from "react";
import { useAuth } from "../hooks/useAuth";

export default function AuthGate() {
    const initialize = useAuth(s => s.initialize);
    useEffect(() => { initialize(); }, []);
    return null;
}


