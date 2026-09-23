import { NAME_KEY, PEER_KEY, SAVE_KEY, STATE_VERSION } from "./constants";
import type { TableState } from "./types";

export function getPeerId(): string {
  if (typeof window === "undefined") return "p-ssr";
  let id = localStorage.getItem(PEER_KEY);
  if (!id) {
    id = `p-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(PEER_KEY, id);
  }
  return id;
}

export function getStoredName(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(NAME_KEY) ?? "";
}

export function setStoredName(name: string) {
  localStorage.setItem(NAME_KEY, name);
}

export function saveTable(state: TableState) {
  try {
    const all = loadAll();
    const slim: TableState = {
      ...state,
      slots: state.slots.map((s) => ({
        ...s,
        character: s.character ? { ...s.character, portrait: s.character.portrait } : null,
      })),
    };
    all[state.code] = slim;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: STATE_VERSION, tables: all }));
  } catch {
    /* quota */
  }
}

export function loadTable(code: string): TableState | null {
  const all = loadAll();
  return all[code] ?? null;
}

export function listTables(): { code: string; master: string; filled: number }[] {
  const all = loadAll();
  return Object.values(all).map((t) => ({
    code: t.code,
    master: t.masterPeerId,
    filled: t.slots.filter((s) => s.character).length,
  }));
}

function loadAll(): Record<string, TableState> {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as { v: number; tables: Record<string, TableState> };
    return parsed.tables ?? {};
  } catch {
    return {};
  }
}
