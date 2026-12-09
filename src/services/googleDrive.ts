import {
  buildDriveListQuery,
  dataUrlToBlob,
  DriveFileItem,
  escapeDriveQueryLiteral,
  sanitizeDriveFileName,
} from "../utils/driveHelpers";

export const MUSCARI_FOLDER_NAME = "Muscari Decor";

const DRIVE_FILES_URL = "https://www.googleapis.com/drive/v3/files";
const DRIVE_UPLOAD_URL = "https://www.googleapis.com/upload/drive/v3/files";

async function handleDriveResponse<T>(res: Response): Promise<T> {
  if (res.status === 401 || res.status === 403) {
    throw new Error("DRIVE_AUTH_EXPIRED");
  }
  if (!res.ok) {
    let message = "Error al conectar con Google Drive.";
    try {
      const errData = await res.json();
      if (errData?.error?.message) {
        message = String(errData.error.message);
      }
    } catch {
      // ignore json parse errors
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function findOrCreateMuscariFolder(accessToken: string): Promise<string> {
  const q = `trashed = false and mimeType = 'application/vnd.google-apps.folder' and name = '${escapeDriveQueryLiteral(
    MUSCARI_FOLDER_NAME
  )}'`;
  const searchParams = new URLSearchParams({
    q,
    fields: "files(id,name)",
    pageSize: "5",
    spaces: "drive",
  });

  const searchRes = await fetch(`${DRIVE_FILES_URL}?${searchParams.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const searchData = await handleDriveResponse<{ files?: { id: string; name: string }[] }>(
    searchRes
  );

  if (searchData.files && searchData.files.length > 0) {
    return searchData.files[0].id;
  }

  const createRes = await fetch(`${DRIVE_FILES_URL}?fields=id,name`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: MUSCARI_FOLDER_NAME,
      mimeType: "application/vnd.google-apps.folder",
      description: "Diseños florales, fichas y fotografías de espacios para Muscari Decor.",
    }),
  });
  const created = await handleDriveResponse<{ id: string }>(createRes);
  return created.id;
}

export async function listDriveFiles(
  accessToken: string,
  options: {
    searchTerm?: string;
    folderId?: string | null;
    imagesOnly?: boolean;
    pageSize?: number;
  } = {}
): Promise<DriveFileItem[]> {
  const q = buildDriveListQuery(options);
  const params = new URLSearchParams({
    q,
    orderBy: "modifiedTime desc",
    pageSize: String(options.pageSize ?? 24),
    fields: "files(id,name,mimeType,size,modifiedTime,webViewLink,thumbnailLink,parents)",
    spaces: "drive",
  });

  const res = await fetch(`${DRIVE_FILES_URL}?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await handleDriveResponse<{ files?: DriveFileItem[] }>(res);
  return data.files ?? [];
}

export async function uploadBlobToDrive(
  accessToken: string,
  options: {
    filename: string;
    blob: Blob;
    description?: string;
    folderId?: string;
  }
): Promise<DriveFileItem> {
  const safeName = sanitizeDriveFileName(options.filename);
  const metadata: Record<string, unknown> = {
    name: safeName,
    description: options.description || "Archivo de proyecto floral · Muscari Decor",
  };
  if (options.folderId) {
    metadata.parents = [options.folderId];
  }

  const form = new FormData();
  form.append(
    "metadata",
    new Blob([JSON.stringify(metadata)], { type: "application/json; charset=UTF-8" })
  );
  form.append("file", options.blob, safeName);

  const res = await fetch(
    `${DRIVE_UPLOAD_URL}?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink,thumbnailLink`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: form,
    }
  );
  return handleDriveResponse<DriveFileItem>(res);
}

export async function uploadDataUrlToDrive(
  accessToken: string,
  options: {
    filename: string;
    dataUrl: string;
    description?: string;
    ensureMuscariFolder?: boolean;
  }
): Promise<DriveFileItem> {
  const folderId = options.ensureMuscariFolder
    ? await findOrCreateMuscariFolder(accessToken)
    : undefined;
  const blob = dataUrlToBlob(options.dataUrl);
  return uploadBlobToDrive(accessToken, {
    filename: options.filename,
    blob,
    description: options.description,
    folderId,
  });
}

export async function downloadDriveImageAsFile(
  accessToken: string,
  fileId: string,
  fileName: string,
  mimeType: string
): Promise<File> {
  const res = await fetch(`${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}?alt=media`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (res.status === 401 || res.status === 403) {
    throw new Error("DRIVE_AUTH_EXPIRED");
  }
  if (!res.ok) {
    throw new Error("No se pudo descargar la fotografía desde Google Drive.");
  }
  const blob = await res.blob();
  const safeName = sanitizeDriveFileName(fileName, "espacio-drive.jpg");
  return new File([blob], safeName, { type: blob.type || mimeType || "image/jpeg" });
}

export async function renameDriveFile(
  accessToken: string,
  fileId: string,
  newName: string
): Promise<DriveFileItem> {
  const safeName = sanitizeDriveFileName(newName);
  const res = await fetch(
    `${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}?fields=id,name,mimeType,size,modifiedTime,webViewLink,thumbnailLink`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: safeName }),
    }
  );
  return handleDriveResponse<DriveFileItem>(res);
}

export async function trashDriveFile(accessToken: string, fileId: string): Promise<void> {
  const res = await fetch(`${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ trashed: true }),
  });
  await handleDriveResponse<{ id: string }>(res);
}
