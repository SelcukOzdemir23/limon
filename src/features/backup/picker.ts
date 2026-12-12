import { requireNativeModule } from 'expo-modules-core';
import { Directory, File } from 'expo-file-system';

/**
 * The system file dialogs, with cancel told apart from failure. `File.pickFileAsync`
 * reports every failure as a cancel, so the native call is made directly (research R2).
 */
type Native = {
  pickFileAsync(options: { mimeTypes: string[]; multipleFiles: false }): Promise<{ uri: string }>;
};
const native = requireNativeModule<Native>('FileSystem');

export class PickerCancelled extends Error {}
/**
 * expo-modules-core loses its dialog registration when Android rebuilds the screen while
 * the app runs (after a font or display size change); a new start restores it.
 */
export class PickerUnavailable extends Error {}

function classify(e: unknown): Error {
  const { code, message } = (e ?? {}) as { code?: unknown; message?: unknown };
  const text = `${typeof code === 'string' ? code : ''} ${typeof message === 'string' ? message : ''}`;
  if (/unregistered ActivityResultLauncher/i.test(text)) return new PickerUnavailable();
  if (/cancel/i.test(text)) return new PickerCancelled();
  return e instanceof Error ? e : new Error(text);
}

export async function pickFolder(): Promise<Directory> {
  try {
    return await Directory.pickDirectoryAsync();
  } catch (e) {
    throw classify(e);
  }
}

export async function pickFile(mimeTypes: string[]): Promise<File> {
  try {
    const { uri } = await native.pickFileAsync({ mimeTypes, multipleFiles: false });
    return new File(uri);
  } catch (e) {
    throw classify(e);
  }
}
