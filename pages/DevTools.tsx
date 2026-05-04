import { importSampleData } from "../storage";

export default function DevTools() {
    return (
        <div style={{ maxWidth: 640, margin: "24px auto", padding: 16 }}>
            <h3>Developer Tools</h3>
            <button onClick={() => { importSampleData(); alert("Sample data seeded"); }}>Seed Sample Data</button>
        </div>
    );
}


