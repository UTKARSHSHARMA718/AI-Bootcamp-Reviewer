import { SYSTEM_MODE } from "@/common/types/system.types";
import { SessionStatus } from "@/modules/admin/users/users.type";

export interface GetSessionPromptResponse {
  prompt: string;
}

export interface GetSessionPromptPayload {
  sessionId: string;
}

export interface GetSessionsPayload {
  mode?: SYSTEM_MODE
  status?: SessionStatus
}

export interface Session {
  id: string;
  type: SYSTEM_MODE;
  status: "pending" | "in_progress" | "completed";
  createdAt: string;
  updatedAt: string;
}

export interface GetSessionsResponse {
  sessions: Session[];
}