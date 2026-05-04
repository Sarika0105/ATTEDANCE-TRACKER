import { v4 as uuidv4 } from "uuid";
import { addDays, format } from "date-fns";
import * as XLSX from "xlsx";
import { type AppData, type AttendanceRecord, type AttendanceEntry, type GroupKey, type Student, type Teacher, GROUP_LABELS, ALL_GROUPS } from "./types";

const STORAGE_KEY = "attendance_app_data_v1";
const SESSION_KEY = "attendance_app_session_v1";

function readData(): AppData {
    const json = localStorage.getItem(STORAGE_KEY);
    if (!json) {
        const initial: AppData = { teachers: [], students: [], attendance: [] };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
    }
    try {
        return JSON.parse(json) as AppData;
    } catch {
        const fallback: AppData = { teachers: [], students: [], attendance: [] };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
        return fallback;
    }
}

function writeData(data: AppData): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function createTeacher(username: string, email: string, password: string): Teacher {
    const data = readData();
    if (data.teachers.some(t => t.username.toLowerCase() === username.toLowerCase())) {
        throw new Error("Username already exists");
    }
    if (data.teachers.some(t => t.email.toLowerCase() === email.toLowerCase())) {
        throw new Error("Email already exists");
    }
    const teacher: Teacher = {
        id: uuidv4(),
        username,
        email,
        passwordHash: password,
        createdAt: new Date().toISOString(),
    };
    data.teachers.push(teacher);
    writeData(data);
    return teacher;
}

export function authenticate(identifier: string, password: string): Teacher | null {
    const data = readData();
    const teacher = data.teachers.find(t => (t.username === identifier || t.email === identifier) && t.passwordHash === password);
    if (!teacher) return null;
    localStorage.setItem(SESSION_KEY, JSON.stringify({ teacherId: teacher.id }));
    return teacher;
}

export function getCurrentTeacher(): Teacher | null {
    const session = localStorage.getItem(SESSION_KEY);
    if (!session) return null;
    const { teacherId } = JSON.parse(session) as { teacherId: string };
    const data = readData();
    return data.teachers.find(t => t.id === teacherId) ?? null;
}

export function logout(): void {
    localStorage.removeItem(SESSION_KEY);
}

export function listStudents(group?: GroupKey): Student[] {
    const data = readData();
    return group ? data.students.filter(s => s.group === group) : data.students;
}

export function addStudent(student: Omit<Student, "id">): Student {
    const data = readData();
    const newStudent: Student = { ...student, id: uuidv4() };
    data.students.push(newStudent);
    writeData(data);
    return newStudent;
}

export function deleteStudent(studentId: string): void {
    const data = readData();
    data.students = data.students.filter(s => s.id !== studentId);
    // also remove attendance entries referencing this student
    data.attendance = data.attendance.map(rec => ({
        ...rec,
        entries: rec.entries.filter(e => e.studentId !== studentId),
    }));
    writeData(data);
}

export function saveAttendance(record: Omit<AttendanceRecord, "id" | "createdAt" | "updatedAt">): AttendanceRecord {
    const data = readData();
    // prevent duplicates per teacher+group+date
    const existing = data.attendance.find(r => r.teacherId === record.teacherId && r.group === record.group && r.date === record.date);
    const nowIso = new Date().toISOString();
    if (existing) {
        existing.entries = record.entries;
        existing.updatedAt = nowIso;
        writeData(data);
        return existing;
    }
    const newRecord: AttendanceRecord = {
        id: uuidv4(),
        createdAt: nowIso,
        updatedAt: nowIso,
        ...record,
    };
    data.attendance.push(newRecord);
    writeData(data);
    return newRecord;
}

export function listAttendance(filter?: { teacherId?: string; group?: GroupKey; date?: string }): AttendanceRecord[] {
    const data = readData();
    return data.attendance.filter(r =>
        (filter?.teacherId ? r.teacherId === filter.teacherId : true) &&
        (filter?.group ? r.group === filter.group : true) &&
        (filter?.date ? r.date === filter.date : true)
    );
}

export function getAttendanceById(id: string): AttendanceRecord | null {
    const data = readData();
    return data.attendance.find(r => r.id === id) ?? null;
}

export function findAttendanceByKey(teacherId: string, group: GroupKey, date: string): AttendanceRecord | null {
    const data = readData();
    return data.attendance.find(r => r.teacherId === teacherId && r.group === group && r.date === date) ?? null;
}

export function deleteAttendance(id: string): void {
    const data = readData();
    data.attendance = data.attendance.filter(r => r.id !== id);
    writeData(data);
}

export function attendanceStatsForDate(date: string, group?: GroupKey) {
    const records = listAttendance({ date, group });
    let present = 0;
    let absent = 0;
    records.forEach(r => {
        r.entries.forEach(e => {
            if (e.status === "present") present += 1; else absent += 1;
        });
    });
    return { present, absent, total: present + absent, rate: (present + absent) ? Math.round((present / (present + absent)) * 100) : 0 };
}

export function getStudentAttendanceHistory(studentId: string, startDate?: string, endDate?: string): AttendanceEntry[] {
    const data = readData();
    const entries: AttendanceEntry[] = [];

    data.attendance.forEach(record => {
        // Filter by date range if provided
        if (startDate && record.date < startDate) return;
        if (endDate && record.date > endDate) return;

        const studentEntry = record.entries.find(e => e.studentId === studentId);
        if (studentEntry) {
            entries.push({
                ...studentEntry,
                // Add date and group info for easier processing
                date: record.date,
                group: record.group,
            } as AttendanceEntry & { date: string; group: GroupKey });
        }
    });

    return entries.sort((a, b) => (b as any).date.localeCompare((a as any).date));
}

export function getStudentStats(studentId: string, startDate?: string, endDate?: string) {
    const entries = getStudentAttendanceHistory(studentId, startDate, endDate);
    const present = entries.filter(e => e.status === "present").length;
    const absent = entries.filter(e => e.status === "absent").length;
    const total = present + absent;

    return {
        present,
        absent,
        total,
        rate: total > 0 ? Math.round((present / total) * 100) : 0,
        entries
    };
}

export function getStudentById(studentId: string): Student | null {
    const data = readData();
    return data.students.find(s => s.id === studentId) ?? null;
}

export function importSampleData(teacher?: { username: string; email: string; password: string }) {
    const data = readData();
    if (data.students.length > 0 || data.teachers.length > 0) return;
    const t = createTeacher(teacher?.username ?? "teacher", teacher?.email ?? "teacher@example.com", teacher?.password ?? "teacher123");
    const groups: GroupKey[] = ["digital_marketing", "web_development", "hr_team", "graphic_design", "data_science", "mobile_app"];
    let studentCounter = 1;
    groups.forEach(g => {
        for (let i = 0; i < 5; i++) {
            const idNumber = `STU${String(studentCounter).padStart(4, '0')}`;
            addStudent({ idNumber, name: `Student ${studentCounter}`, email: `student${studentCounter}@example.com`, group: g });
            studentCounter++;
        }
    });
    // add a couple of recent attendance days
    const today = new Date();
    const d0 = format(today, "yyyy-MM-dd");
    const d1 = format(addDays(today, -1), "yyyy-MM-dd");
    [d1, d0].forEach(dateStr => {
        groups.forEach(g => {
            const entries = listStudents(g).map(s => ({ studentId: s.id, status: Math.random() > 0.2 ? "present" as const : "absent" as const, inTime: "09:00", outTime: "17:00" }));
            saveAttendance({ teacherId: t.id, group: g, date: dateStr, entries });
        });
    });
}

// Excel Export Functions
export function exportAttendanceToExcel(date?: string, group?: GroupKey) {
    const data = readData();
    const records = listAttendance({ date, group });

    // Create workbook
    const workbook = XLSX.utils.book_new();

    // Summary sheet
    const summaryData = [
        ["Attendance Summary"],
        ["Date", date || "All Dates"],
        ["Group", group ? GROUP_LABELS[group] : "All Groups"],
        ["Total Records", records.length],
        ["", ""],
        ["Group", "Date", "Total Students", "Present", "Absent", "Attendance Rate"]
    ];

    records.forEach(record => {
        const present = record.entries.filter(e => e.status === "present").length;
        const absent = record.entries.filter(e => e.status === "absent").length;
        const total = present + absent;
        const rate = total > 0 ? Math.round((present / total) * 100) : 0;

        summaryData.push([
            GROUP_LABELS[record.group],
            record.date,
            total,
            present,
            absent,
            `${rate}%`
        ]);
    });

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");

    // Detailed records sheet
    const detailedData = [
        ["Detailed Attendance Records"],
        ["Student ID", "Student Name", "Group", "Date", "Status", "In Time", "Out Time"]
    ];

    records.forEach(record => {
        record.entries.forEach(entry => {
            const student = data.students.find(s => s.id === entry.studentId);
            if (student) {
                detailedData.push([
                    student.idNumber,
                    student.name,
                    GROUP_LABELS[student.group],
                    record.date,
                    entry.status.toUpperCase(),
                    entry.inTime || "N/A",
                    entry.outTime || "N/A"
                ]);
            }
        });
    });

    const detailedSheet = XLSX.utils.aoa_to_sheet(detailedData);
    XLSX.utils.book_append_sheet(workbook, detailedSheet, "Detailed Records");

    // Students sheet
    const studentsData = [
        ["Students List"],
        ["ID Number", "Name", "Email", "Group"]
    ];

    const studentsToShow = group ? data.students.filter(s => s.group === group) : data.students;
    studentsToShow.forEach(student => {
        studentsData.push([
            student.idNumber,
            student.name,
            student.email,
            GROUP_LABELS[student.group]
        ]);
    });

    const studentsSheet = XLSX.utils.aoa_to_sheet(studentsData);
    XLSX.utils.book_append_sheet(workbook, studentsSheet, "Students");

    // Generate filename
    const filename = `attendance_report_${date || 'all_dates'}_${group ? GROUP_LABELS[group].replace(/\s+/g, '_') : 'all_groups'}_${format(new Date(), 'yyyy-MM-dd')}.xlsx`;

    // Download file
    XLSX.writeFile(workbook, filename);
}

export function getDailyReportData(date: string) {
    const records = listAttendance({ date });

    // Group records by department
    const departmentData = ALL_GROUPS.map(group => {
        const groupRecords = records.filter(r => r.group === group);
        const groupStudents = listStudents(group);

        let present = 0;
        let absent = 0;
        let totalStudents = groupStudents.length;

        if (groupRecords.length > 0) {
            // Use the first record for this group (should be only one per group per date)
            const record = groupRecords[0];
            present = record.entries.filter(e => e.status === "present").length;
            absent = record.entries.filter(e => e.status === "absent").length;
        }

        const attendanceRate = totalStudents > 0 ? Math.round((present / totalStudents) * 100) : 0;

        return {
            group,
            groupName: GROUP_LABELS[group],
            totalStudents,
            present,
            absent,
            attendanceRate,
            records: groupRecords
        };
    });

    // Calculate overall totals
    const overallTotals = departmentData.reduce((acc, dept) => ({
        totalStudents: acc.totalStudents + dept.totalStudents,
        present: acc.present + dept.present,
        absent: acc.absent + dept.absent
    }), { totalStudents: 0, present: 0, absent: 0 });

    const overallRate = overallTotals.totalStudents > 0
        ? Math.round((overallTotals.present / overallTotals.totalStudents) * 100)
        : 0;

    return {
        date,
        departments: departmentData,
        overall: {
            ...overallTotals,
            attendanceRate: overallRate
        }
    };
}

export function exportDailyReportToExcel(date: string) {
    const reportData = getDailyReportData(date);
    const data = readData();

    // Create workbook
    const workbook = XLSX.utils.book_new();

    // Summary sheet
    const summaryData = [
        ["Daily Attendance Report"],
        ["Date", reportData.date],
        ["", ""],
        ["Overall Summary"],
        ["Total Students", reportData.overall.totalStudents],
        ["Present", reportData.overall.present],
        ["Absent", reportData.overall.absent],
        ["Attendance Rate", `${reportData.overall.attendanceRate}%`],
        ["", ""],
        ["Department Breakdown"],
        ["Department", "Total Students", "Present", "Absent", "Attendance Rate"]
    ];

    reportData.departments.forEach(dept => {
        summaryData.push([
            dept.groupName,
            dept.totalStudents,
            dept.present,
            dept.absent,
            `${dept.attendanceRate}%`
        ]);
    });

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Daily Summary");

    // Detailed records sheet
    const detailedData = [
        ["Detailed Attendance Records"],
        ["Department", "Student ID", "Student Name", "Status", "In Time", "Out Time"]
    ];

    reportData.departments.forEach(dept => {
        if (dept.records.length > 0) {
            const record = dept.records[0]; // Should be only one record per department per date
            record.entries.forEach(entry => {
                const student = data.students.find(s => s.id === entry.studentId);
                if (student) {
                    detailedData.push([
                        dept.groupName,
                        student.idNumber,
                        student.name,
                        entry.status.toUpperCase(),
                        entry.inTime || "N/A",
                        entry.outTime || "N/A"
                    ]);
                }
            });
        }
    });

    const detailedSheet = XLSX.utils.aoa_to_sheet(detailedData);
    XLSX.utils.book_append_sheet(workbook, detailedSheet, "Detailed Records");

    // Generate filename
    const filename = `daily_report_${date}_${format(new Date(), 'yyyy-MM-dd')}.xlsx`;

    // Download file
    XLSX.writeFile(workbook, filename);
}

export function exportStudentReportToExcel(studentId: string, startDate?: string, endDate?: string) {
    const student = getStudentById(studentId);
    if (!student) return;

    const stats = getStudentStats(studentId, startDate, endDate);

    // Create workbook
    const workbook = XLSX.utils.book_new();

    // Student summary sheet
    const summaryData = [
        ["Individual Student Report"],
        ["Student Information"],
        ["Name", student.name],
        ["ID Number", student.idNumber],
        ["Email", student.email],
        ["Group", GROUP_LABELS[student.group]],
        ["", ""],
        ["Report Period"],
        ["Start Date", startDate || "All Time"],
        ["End Date", endDate || "All Time"],
        ["", ""],
        ["Attendance Statistics"],
        ["Total Days", stats.total],
        ["Present Days", stats.present],
        ["Absent Days", stats.absent],
        ["Attendance Rate", `${stats.rate}%`],
        ["", ""],
        ["Daily Records"],
        ["Date", "Status", "In Time", "Out Time"]
    ];

    stats.entries.forEach(entry => {
        summaryData.push([
            (entry as any).date,
            entry.status.toUpperCase(),
            entry.inTime || "N/A",
            entry.outTime || "N/A"
        ]);
    });

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Student Report");

    // Generate filename
    const filename = `student_report_${student.idNumber}_${student.name.replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd')}.xlsx`;

    // Download file
    XLSX.writeFile(workbook, filename);
}