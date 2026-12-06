import { accessToken } from '@/lib/booking/google';

/**
 * The company's Google Drive, through its REST API, with the same Google
 * account as the calendar and the `drive.file` permission: the site only sees
 * the files it creates itself. Every booking gets its own folder inside one
 * "Axis Services · Rendez-vous du site" folder (created on first use, at the
 * root of the company's Drive): a project sheet (a Google Doc) and the
 * documents the client joined. The documents go from the client's browser
 * straight to Google through one upload link per file, made here. Server-only.
 */

const API = process.env.GOOGLE_DRIVE_API_URL || 'https://www.googleapis.com/drive/v3';
const UPLOAD = process.env.GOOGLE_DRIVE_UPLOAD_URL || 'https://www.googleapis.com/upload/drive/v3';
const FOLDER = 'application/vnd.google-apps.folder';
const ROOT_NAME = 'Axis Services · Rendez-vous du site';
/* the root folder carries this mark, so it is found again whatever it is renamed to */
const ROOT_MARK = { key: 'axisRole', value: 'bookings' };

type DriveFile = { id: string; webViewLink?: string };

async function drive(url: string, init: RequestInit = {}) {
  return fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${await accessToken()}`, ...init.headers },
    cache: 'no-store',
  });
}

async function json<T>(res: Response, what: string): Promise<T> {
  if (!res.ok) throw new Error(`google drive ${what}: ${res.status} ${await res.text()}`);
  return (await res.json()) as T;
}

/* one lookup per server instance; concurrent first bookings share it */
let root: Promise<string> | null = null;

function rootFolder() {
  root ??= (async () => {
    const q = `appProperties has { key='${ROOT_MARK.key}' and value='${ROOT_MARK.value}' } and mimeType='${FOLDER}' and trashed=false`;
    const found = await json<{ files: DriveFile[] }>(
      await drive(`${API}/files?${new URLSearchParams({ q, fields: 'files(id)', pageSize: '1', spaces: 'drive' })}`),
      'search',
    );
    if (found.files[0]) return found.files[0].id;
    const created = await json<DriveFile>(
      await drive(`${API}/files?fields=id`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: ROOT_NAME, mimeType: FOLDER, appProperties: { [ROOT_MARK.key]: ROOT_MARK.value } }),
      }),
      'root folder',
    );
    return created.id;
  })().catch((error) => {
    root = null;
    throw error;
  });
  return root;
}

/** a booking's folder, inside the root one; its link opens it in Drive */
export async function createBookingFolder(name: string): Promise<{ id: string; url: string }> {
  const parent = await rootFolder();
  const folder = await json<DriveFile>(
    await drive(`${API}/files?fields=id,webViewLink`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, mimeType: FOLDER, parents: [parent] }),
    }),
    'folder',
  );
  return { id: folder.id, url: folder.webViewLink ?? `https://drive.google.com/drive/folders/${folder.id}` };
}

/** a Google Doc in a folder, from HTML (Drive converts it) */
export async function createDoc(folderId: string, name: string, html: string) {
  const boundary = `axis${Math.random().toString(36).slice(2)}`;
  const metadata = { name, mimeType: 'application/vnd.google-apps.document', parents: [folderId] };
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n${html}\r\n--${boundary}--`;
  await json<DriveFile>(
    await drive(`${UPLOAD}/files?uploadType=multipart&fields=id`, {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body,
    }),
    'doc',
  );
}

/**
 * An upload link for one file into a folder (a resumable upload session):
 * the browser at `origin` sends the file's bytes to it directly. Google holds
 * it to the declared size and type.
 */
export async function uploadLink(folderId: string, file: { name: string; size: number; type: string }, origin: string) {
  const res = await drive(`${UPLOAD}/files?uploadType=resumable&fields=id`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': file.type || 'application/octet-stream',
      'X-Upload-Content-Length': String(file.size),
      /* lets the browser at this origin send the bytes (CORS) */
      Origin: origin,
    },
    body: JSON.stringify({ name: file.name, parents: [folderId] }),
  });
  const link = res.headers.get('location');
  if (!res.ok || !link) throw new Error(`google drive upload link: ${res.status} ${await res.text()}`);
  return link;
}
