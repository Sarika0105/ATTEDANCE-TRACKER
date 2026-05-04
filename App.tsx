// Replacement backend API using local storage helpers
import { addStudent as storageAddStudent, listStudents, deleteStudent as storageDeleteStudent, saveAttendance, listAttendance, deleteAttendance as storageDeleteAttendance } from "./storage";
import type { GroupKey } from "./types";

// Students CRUD wrappers (return shape similar to Supabase: { data, error })
export async function addStudent(student: { name: string; email: string; group: GroupKey; idNumber: string }) {
    try {
        const res = storageAddStudent({ idNumber: student.idNumber, name: student.name, email: student.email, group: student.group });
        return { data: res, error: null };
    } catch (err: any) {
        return { data: null, error: err };
    }
}

export async function getStudents() {
    try {
        const res = listStudents();
        return { data: res, error: null };
    } catch (err: any) {
        return { data: null, error: err };
    }
}

export async function updateStudent(..._args: any[]) {
    // Not implemented in local storage wrapper
    return { data: null, error: new Error("updateStudent not implemented for local storage") };
}

export async function deleteStudent(id: string | number) {
    try {
        await Promise.resolve(storageDeleteStudent(String(id)));
        return { data: null, error: null };
    } catch (err: any) {
        return { data: null, error: err };
    }
}

// Attendance CRUD wrappers
export async function addAttendance(attendance: { student_id: number; date: string; status: string; time: string }) {
    try {
        // We don't have group context here; use a permissive cast to satisfy types.
        const saved = saveAttendance({ teacherId: attendance.student_id ? String(attendance.student_id) : "", group: "" as any as GroupKey, date: attendance.date, entries: [{ studentId: String(attendance.student_id), status: attendance.status as any, inTime: undefined, outTime: undefined }] });
        return { data: saved, error: null };
    } catch (err: any) {
        return { data: null, error: err };
    }
}

export async function getAttendance() {
    try {
        const res = listAttendance();
        return { data: res, error: null };
    } catch (err: any) {
        return { data: null, error: err };
    }
}

export async function updateAttendance(..._args: any[]) {
    // Not implemented for local storage wrapper
    return { data: null, error: new Error("updateAttendance not implemented for local storage") };
}

export async function deleteAttendance(id: number) {
    try {
        await Promise.resolve(storageDeleteAttendance(id as any));
        return { data: null, error: null };
    } catch (err: any) {
        return { data: null, error: err };
    }
}

import { BrowserRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Students from "./pages/Students";
import Attendance from "./pages/Attendance";
import Analysis from "./pages/Analysis";
import IndividualStudentReport from "./pages/IndividualStudentReport";
import DailyReport from "./pages/DailyReport";
import DevTools from "./pages/DevTools";
import { useEffect } from "react";
import { useAuth } from "./hooks/useAuth";
import './App.css'

export default function App() {
    const { initialize } = useAuth();
    useEffect(() => {
        initialize();
        // eslint-disable-next-line
    }, []);
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/dev" element={<DevTools />} />
                <Route element={<ProtectedRoute />}>
                    <Route index element={<Dashboard />} />
                    <Route path="/students" element={<Students />} />
                    <Route path="/attendance/:group" element={<Attendance />} />
                    <Route path="/analysis" element={<Analysis />} />
                    <Route path="/student-report" element={<IndividualStudentReport />} />
                    <Route path="/daily-report" element={<DailyReport />} />
                </Route>
                <Route path="*" element={<Login />} />
            </Routes>
        </BrowserRouter>
    )
}
