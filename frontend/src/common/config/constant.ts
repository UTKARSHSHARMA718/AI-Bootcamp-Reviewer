export const ROUTES = {
  COMMON: {
    HOME: "/",
    LOGIN: "/login",
    FORGOT_PASSWORD: "/forgot-password",
    RESET_PASSWORD: "/reset-password",
    UNAUTHORIZED: "/unauthorized",
    NOT_FOUND: "/_not-found",
  },

  ADMIN: {

    USERS_MANAGEMENT: "/admin/users",
    PROFILES_MANAGEMENT: "/admin/profiles",
    SESSIONS_MANAGEMENT: "/admin/sessions",
    USER_DETAILS: (id: string | number) => `/admin/users/${id}`,

    AI_TRAINING: {
      TOPICS: "/admin/ai-training/topics",
      DASHBOARD: "/admin/ai-training/dashboard",
    },

    BOOTCAMP: {
      TOPICS: "/admin/bootcamp/topics",
      DASHBOARD: "/admin/bootcamp/dashboard",
    },
  },

  CANDIDATE: {
    MODES: "/candidate/modes",

    AI_TRAINING: {
      DASHBOARD: "/candidate/ai-training",
      SESSION: "/candidate/ai-training/session",
      SESSION_DETAILS: (id: string | number) =>
        `/candidate/ai-training/session/${id}`,
      PROGRESS: "/candidate/ai-training/reports",
    },

    BOOTCAMP: {
      DASHBOARD: "/candidate/bootcamp",
      SESSION: "/candidate/bootcamp/session",
      SESSION_DETAILS: (id: string | number) =>
        `/candidate/bootcamp/session/${id}`,
      PROGRESS: "/candidate/bootcamp/reports",
    },
  },

  API: {
    AUTH: "/api/auth/[...nextauth]",
  },
} as const;

export const GRADIENTS = [
  "bg-gradient-to-r from-blue-50 to-blue-100",
  "bg-gradient-to-r from-sky-50 to-sky-100",
  "bg-gradient-to-r from-indigo-50 to-indigo-100",
  "bg-gradient-to-r from-slate-50 to-slate-100",
  "bg-gradient-to-r from-gray-50 to-gray-100",
  "bg-gradient-to-r from-cyan-50 to-blue-100",
  "bg-gradient-to-r from-blue-50 to-indigo-50",
  "bg-gradient-to-r from-sky-50 to-cyan-100",
  "bg-gradient-to-r from-indigo-50 to-slate-100",
  "bg-gradient-to-r from-gray-50 to-blue-50",
  "bg-gradient-to-r from-slate-50 to-indigo-100",
];
