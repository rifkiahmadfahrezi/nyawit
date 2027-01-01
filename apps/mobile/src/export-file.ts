import { Directory, File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";

const folder = new Directory(Paths.cache, "export");

export function clearExports() {
  if (folder.exists) folder.delete();
}

/** Menulis file ke cache aplikasi, lalu membuka lembar bagikan Android. File lama dihapus lebih dulu. */
export async function shareFile({ name, type, content }: { name: string; type: string; content: string }) {
  clearExports();
  folder.create();
  const file = new File(folder, name);
  await file.write(content);
  await shareAsync(file.uri, { mimeType: type, dialogTitle: name });
}
