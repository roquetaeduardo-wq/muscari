export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  thumbnailLink?: string;
  parents?: string[];
}

export function escapeDriveQueryLiteral(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

export function buildDriveListQuery(options: {
  searchTerm?: string;
  folderId?: string | null;
  imagesOnly?: boolean;
}): string {
  const clauses: string[] = ["trashed = false"];

  if (options.folderId) {
    clauses.push(`'${escapeDriveQueryLiteral(options.folderId)}' in parents`);
  }

  if (options.imagesOnly) {
    clauses.push("mimeType contains 'image/'");
  }

  const trimmed = (options.searchTerm ?? "").trim();
  if (trimmed) {
    clauses.push(`name contains '${escapeDriveQueryLiteral(trimmed)}'`);
  }

  return clauses.join(" and ");
}

export function sanitizeDriveFileName(raw: string, fallback = "muscari-decor-archivo"): string {
  const cleaned = raw
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  return cleaned || fallback;
}

export function isSafeExternalUrl(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isImageMimeType(mimeType: string | undefined): boolean {
  return Boolean(mimeType && mimeType.toLowerCase().startsWith("image/"));
}

export function isFolderMimeType(mimeType: string | undefined): boolean {
  return mimeType === "application/vnd.google-apps.folder";
}

export function formatDriveFileSize(sizeStr: string | undefined): string {
  const bytes = Number(sizeStr);
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64 = ""] = dataUrl.split(",");
  const mimeMatch = /data:([^;]+);base64/i.exec(header || "");
  const mimeType = mimeMatch?.[1] || "image/png";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}
