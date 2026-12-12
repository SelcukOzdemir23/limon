import { Directory, File } from 'expo-file-system';
import { toIsoDate } from '@/features/ledger/format';
import { useLedger } from '@/features/ledger/store';
import { useGoals } from '@/features/goals/store';
import { useYardstick } from '@/features/yardstick/store';
import { useLanguage } from '@/shared/i18n/language';
import { fileName, parse, serialize, type Backup, type ImportError } from './format';
import { readBackup, replaceAll } from './repository';

/** The system picker rejects with a coded error when the user backs out (research R2). */
const isCancel = (e: unknown): boolean => {
  const { code, message } = (e ?? {}) as { code?: unknown; message?: unknown };
  return (
    (typeof code === 'string' && code.includes('CANCEL')) ||
    (typeof message === 'string' && message.toLowerCase().includes('cancel'))
  );
};

export type ExportOutcome =
  | { kind: 'cancelled' }
  | { kind: 'written'; file: string; transactions: number; goals: number }
  | { kind: 'failed' };

/** Asks for a folder and writes the file there (spec US1); never throws. */
export async function exportData(): Promise<ExportOutcome> {
  let folder: Directory;
  try {
    folder = await Directory.pickDirectoryAsync();
  } catch (e) {
    return isCancel(e) ? { kind: 'cancelled' } : { kind: 'failed' };
  }
  try {
    const now = new Date();
    const backup = await readBackup(now.toISOString());
    const name = fileName(toIsoDate(now));
    const file = folder.createFile(name, 'application/json');
    file.write(serialize(backup));
    return {
      kind: 'written',
      // The folder may have renamed it, e.g. "limon-2026-12-12 (1).json".
      file: file.name || name,
      transactions: backup.transactions.length,
      goals: backup.goals.length,
    };
  } catch {
    return { kind: 'failed' };
  }
}

export type PickOutcome =
  | { kind: 'cancelled' }
  | { kind: 'unreadable' }
  | { kind: 'refused'; error: ImportError }
  | { kind: 'ready'; backup: Backup };

/** Asks for a file and checks all of it; nothing changes yet (spec FR-004). */
export async function pickImport(): Promise<PickOutcome> {
  let text: string;
  try {
    // Some file apps label JSON as plain text or as a generic download.
    const picked = await File.pickFileAsync({
      mimeTypes: ['application/json', 'text/plain', 'application/octet-stream'],
    });
    if (picked.canceled) return { kind: 'cancelled' };
    text = await picked.result.text();
  } catch (e) {
    return isCancel(e) ? { kind: 'cancelled' } : { kind: 'unreadable' };
  }
  const parsed = parse(text);
  return parsed.ok
    ? { kind: 'ready', backup: parsed.backup }
    : { kind: 'refused', error: parsed.error };
}

/** Replaces everything, then reloads every store so each screen shows it (FR-005, FR-007). */
export async function applyImport(backup: Backup): Promise<boolean> {
  try {
    await replaceAll(backup);
  } catch {
    return false;
  }
  useLedger.getState().dropUndo();
  useGoals.getState().dropUndo();
  await Promise.all([
    useLedger.getState().load(),
    useGoals.getState().load(),
    useYardstick.getState().load(),
    useLanguage.getState().load(),
  ]);
  return true;
}
