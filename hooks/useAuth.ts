import { create } from "zustand";
import { createTeacher, authenticate, getCurrentTeacher, logout as storageLogout } from "../storage";


interface AuthState {
    user: any | null;
    session: any | null;
    initialize: () => void;
    signup: (email: string, password: string, user_metadata?: Record<string, any>) => Promise<any>;
    login: (emailOrUsername: string, password: string) => Promise<any>;
    signout: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
    user: null,
    session: null,
    initialize: async () => {
        try {
            const current = getCurrentTeacher();
            set({ session: current ? { user: current } : null, user: current ?? null });
        } catch (err) {
            set({ session: null, user: null });
        }
    },
    signup: async (email: string, password: string, user_metadata?: Record<string, any>) => {
        // Expect user_metadata to contain { username }
        const username = user_metadata?.username ?? email.split("@")[0];
        try {
            const user = createTeacher(username, email, password);
            set({ user, session: { user } });
            return user;
        } catch (err: any) {
            throw err;
        }
    },
    login: async (emailOrUsername: string, password: string) => {
        // storage.authenticate accepts username or email
        const user = authenticate(emailOrUsername, password);
        if (!user) throw new Error("Invalid credentials");
        set({ user, session: { user } });
        return user;
    },
    signout: async () => {
        storageLogout();
        set({ user: null, session: null });
    },
}));