import { JWT } from "google-auth-library";

import { loadServiceAccount } from "@/lib/firebase-admin";

/**
 * Appends rows to a Google Sheet with the Firebase service account. The
 * sheet must be shared with that account's `client_email` (Editor) and the
 * Google Sheets API enabled on the Firebase project.
 */
export interface SheetTarget {
  spreadsheetId: string;
  sheetName: string;
}

export class SheetsConfigError extends Error {}

/** A non-2xx answer from the Sheets API. */
export class SheetsApiError extends Error {
  constructor(
    public readonly status: number,
    body: string,
  ) {
    super(`Google Sheets ${status}: ${body.slice(0, 300)}`);
    this.name = "SheetsApiError";
  }

  /** API not enabled, sheet not shared with the service account, or wrong id. */
  get isSetupProblem() {
    return this.status === 403 || this.status === 404;
  }
}

export function getPreorderSheet(): SheetTarget {
  const spreadsheetId = process.env.PREORDER_SHEET_ID?.trim();
  if (!spreadsheetId)
    throw new SheetsConfigError("PREORDER_SHEET_ID is not configured.");
  return {
    spreadsheetId,
    sheetName: process.env.PREORDER_SHEET_NAME?.trim() || "Preorders",
  };
}

let client: JWT | undefined;

function sheetsClient(): JWT {
  if (client) return client;
  const account = loadServiceAccount();
  client = new JWT({
    email: account.client_email as string,
    key: account.private_key as string,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return client;
}

const API = "https://sheets.googleapis.com/v4/spreadsheets";

async function sheetsFetch(path: string, init?: RequestInit) {
  const { token } = await sheetsClient().getAccessToken();
  const response = await fetch(`${API}/${path}`, {
    ...init,
    headers: {
      ...init?.headers,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!response.ok)
    throw new SheetsApiError(response.status, await response.text());
  return response.json() as Promise<Record<string, unknown>>;
}

const quoteSheet = (name: string) => `'${name.replace(/'/g, "''")}'`;

/** True when cell A1 of the sheet is empty, i.e. no header has been written. */
export async function sheetIsEmpty(target: SheetTarget): Promise<boolean> {
  const range = encodeURIComponent(`${quoteSheet(target.sheetName)}!A1:A1`);
  const data = await sheetsFetch(`${target.spreadsheetId}/values/${range}`);
  return !Array.isArray(data.values) || data.values.length === 0;
}

/** Appends rows as literal values (RAW), so `=` never becomes a formula. */
export async function appendSheetRows(
  target: SheetTarget,
  rows: readonly (readonly string[])[],
): Promise<void> {
  const range = encodeURIComponent(`${quoteSheet(target.sheetName)}!A1`);
  await sheetsFetch(
    `${target.spreadsheetId}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    { method: "POST", body: JSON.stringify({ values: rows }) },
  );
}
