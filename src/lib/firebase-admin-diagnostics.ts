import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export interface FirebaseAdminDiagnostics {
  configured: boolean;
  projectId: string | null;
  source: "json" | "path" | null;
  error: string | null;
}

export function getFirebaseAdminDiagnostics(): FirebaseAdminDiagnostics {
  try {
    const inline = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
    if (inline) {
      const parsed = JSON.parse(inline) as { project_id?: string };
      return {
        configured: true,
        projectId: parsed.project_id ?? null,
        source: "json",
        error: null,
      };
    }

    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    if (serviceAccountPath) {
      const filePath = resolve(process.cwd(), serviceAccountPath);
      const parsed = JSON.parse(readFileSync(filePath, "utf8")) as {
        project_id?: string;
      };
      return {
        configured: true,
        projectId: parsed.project_id ?? null,
        source: "path",
        error: null,
      };
    }

    return {
      configured: false,
      projectId: null,
      source: null,
      error:
        "Missing FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_SERVICE_ACCOUNT_PATH",
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      configured: false,
      projectId: null,
      source: null,
      error: message,
    };
  }
}
