import React, { useCallback, useEffect, useRef, useState } from "react";
import { User } from "firebase/auth";
import {
  ExternalLink,
  FileImage,
  FileText,
  FolderOpen,
  Loader2,
  LogOut,
  Pencil,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  downloadDriveImageAsFile,
  findOrCreateMuscariFolder,
  listDriveFiles,
  MUSCARI_FOLDER_NAME,
  renameDriveFile,
  trashDriveFile,
  uploadBlobToDrive,
} from "../services/googleDrive";
import {
  DriveFileItem,
  formatDriveFileSize,
  isFolderMimeType,
  isImageMimeType,
  isSafeExternalUrl,
  sanitizeDriveFileName,
} from "../utils/driveHelpers";
import { GoogleSignInButton } from "./GoogleSignInButton";

interface DriveStudioSectionProps {
  accessToken: string | null;
  user: User | null;
  isSigningIn: boolean;
  authError: string;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSessionExpired: () => void;
  onUsePhotoInAnalyzer: (file: File) => void;
  refreshSignal: number;
}

export const DriveStudioSection: React.FC<DriveStudioSectionProps> = ({
  accessToken,
  user,
  isSigningIn,
  authError,
  onSignIn,
  onSignOut,
  onSessionExpired,
  onUsePhotoInAnalyzer,
  refreshSignal,
}) => {
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [muscariFolderId, setMuscariFolderId] = useState<string | null>(null);
  const [scopeFilter, setScopeFilter] = useState<"muscari" | "all">("muscari");
  const [searchTerm, setSearchTerm] = useState("");
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [importingFileId, setImportingFileId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  // Explicit user confirmation states for mutating/destructive operations
  const [pendingTrashFile, setPendingTrashFile] = useState<DriveFileItem | null>(null);
  const [pendingRenameFile, setPendingRenameFile] = useState<DriveFileItem | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [mutating, setMutating] = useState(false);

  const fileUploadRef = useRef<HTMLInputElement>(null);

  const loadFiles = useCallback(
    async (explicitSearch?: string) => {
      if (!accessToken) return;
      setLoadingFiles(true);
      setActionError("");
      try {
        let targetFolderId: string | null = null;
        if (scopeFilter === "muscari") {
          targetFolderId = muscariFolderId ?? (await findOrCreateMuscariFolder(accessToken));
          if (!muscariFolderId) setMuscariFolderId(targetFolderId);
        }
        const result = await listDriveFiles(accessToken, {
          folderId: targetFolderId,
          searchTerm: explicitSearch ?? searchTerm,
        });
        setFiles(result);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "No se pudieron cargar tus archivos.";
        if (msg === "DRIVE_AUTH_EXPIRED") {
          onSessionExpired();
          setActionError("Tu sesión de Google Drive expiró. Vuelve a iniciar sesión para continuar.");
        } else {
          setActionError(msg);
        }
      } finally {
        setLoadingFiles(false);
      }
    },
    [accessToken, scopeFilter, muscariFolderId, searchTerm, onSessionExpired]
  );

  useEffect(() => {
    if (accessToken) {
      loadFiles();
    } else {
      setFiles([]);
      setMuscariFolderId(null);
    }
  }, [accessToken, scopeFilter, refreshSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadFiles(searchTerm);
  };

  const handleUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !accessToken) return;
    setUploading(true);
    setActionError("");
    setStatusMessage("");
    try {
      const folderId = muscariFolderId ?? (await findOrCreateMuscariFolder(accessToken));
      setMuscariFolderId(folderId);
      const uploaded = await uploadBlobToDrive(accessToken, {
        filename: file.name,
        blob: file,
        description: "Fotografía o archivo subido desde Muscari Decor",
        folderId,
      });
      setStatusMessage(`«${uploaded.name}» se guardó en tu carpeta ${MUSCARI_FOLDER_NAME}.`);
      await loadFiles();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo subir el archivo a Drive.";
      if (msg === "DRIVE_AUTH_EXPIRED") {
        onSessionExpired();
        setActionError("Tu sesión de Google Drive expiró. Inicia sesión nuevamente.");
      } else {
        setActionError(msg);
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleImportPhoto = async (item: DriveFileItem) => {
    if (!accessToken) return;
    setImportingFileId(item.id);
    setActionError("");
    try {
      const file = await downloadDriveImageAsFile(accessToken, item.id, item.name, item.mimeType);
      onUsePhotoInAnalyzer(file);
      const sectionEl = document.getElementById("prueba");
      if (sectionEl) {
        sectionEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo importar la foto desde Drive.";
      if (msg === "DRIVE_AUTH_EXPIRED") {
        onSessionExpired();
        setActionError("Tu sesión de Google Drive expiró. Inicia sesión nuevamente.");
      } else {
        setActionError(msg);
      }
    } finally {
      setImportingFileId(null);
    }
  };

  const confirmRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingRenameFile || !accessToken) return;
    const nextName = sanitizeDriveFileName(renameDraft, "");
    if (!nextName) return;

    setMutating(true);
    setActionError("");
    try {
      const updated = await renameDriveFile(accessToken, pendingRenameFile.id, nextName);
      setFiles((curr) => curr.map((f) => (f.id === updated.id ? { ...f, name: updated.name } : f)));
      setStatusMessage(`Archivo renombrado a «${updated.name}».`);
      setPendingRenameFile(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo renombrar el archivo.";
      if (msg === "DRIVE_AUTH_EXPIRED") {
        onSessionExpired();
        setActionError("Tu sesión expiró. Inicia sesión de nuevo.");
      } else {
        setActionError(msg);
      }
    } finally {
      setMutating(false);
    }
  };

  const confirmTrash = async () => {
    if (!pendingTrashFile || !accessToken) return;
    setMutating(true);
    setActionError("");
    try {
      await trashDriveFile(accessToken, pendingTrashFile.id);
      setFiles((curr) => curr.filter((f) => f.id !== pendingTrashFile.id));
      setStatusMessage(`«${pendingTrashFile.name}» se movió a la papelera de Google Drive.`);
      setPendingTrashFile(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo mover el archivo a la papelera.";
      if (msg === "DRIVE_AUTH_EXPIRED") {
        onSessionExpired();
        setActionError("Tu sesión expiró. Inicia sesión de nuevo.");
      } else {
        setActionError(msg);
      }
    } finally {
      setMutating(false);
    }
  };

  return (
    <section
      id="drive"
      className="bg-[var(--blush)] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-b border-[var(--line)]"
    >
      <div className="mx-auto max-w-[1240px]">
        <p className="mb-3 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--ink)]">
          <span className="inline-block h-px w-10 bg-[var(--ink)]" aria-hidden="true" />
          Archivo en la nube
        </p>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl leading-[0.98] text-[var(--ink)]">
              Tu estudio en Google Drive
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[var(--soft)] max-w-[60ch]">
              Conecta tu cuenta de Google para importar fotografías de tus espacios directamente a
              Propuesta IA y guardar tus fichas de diseño o comprobantes de pedido en una carpeta
              dedicada.
            </p>
          </div>

          {accessToken && user && (
            <div className="flex flex-wrap items-center gap-3 bg-[var(--paper)] border border-[var(--line)] px-4 py-2.5">
              <div className="text-xs">
                <p className="font-semibold text-[var(--ink)]">
                  {user.displayName || "Cuenta conectada"}
                </p>
                {user.email && <p className="text-[var(--soft)]">{user.email}</p>}
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 border border-[var(--ink)] px-3 py-1.5 min-h-[36px] text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          )}
        </div>

        {!accessToken ? (
          <div className="mt-8 bg-[var(--paper)] border border-[var(--line)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-8 items-center">
            <div>
              <h3 className="font-serif-editorial text-3xl italic text-[var(--ink)]">
                Conecta Google Drive con tu permiso
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--ink)]/85">
                <li>
                  • Importa fotos de tu comedor, sala o recibidor que ya tengas en Drive para
                  analizarlas al instante.
                </li>
                <li>
                  • Guarda automáticamente la lámina PNG de tu diseño y tus comprobantes de pedido en
                  la carpeta <strong>{MUSCARI_FOLDER_NAME}</strong>.
                </li>
                <li>
                  • Consulta, renombra o envía a la papelera tus archivos guardados (siempre con tu
                  confirmación previa).
                </li>
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <GoogleSignInButton
                  onClick={onSignIn}
                  disabled={isSigningIn}
                  label={isSigningIn ? "Conectando…" : "Sign in with Google"}
                />
                {authError && (
                  <p className="text-xs font-medium text-[var(--accent)]" role="alert">
                    {authError}
                  </p>
                )}
              </div>
            </div>

            <div className="border border-[var(--line)] bg-[var(--bg)] p-6 text-sm text-[var(--soft)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                Privacidad de tu sesión
              </p>
              <p className="mt-2 leading-relaxed text-[var(--ink)]/85">
                Tu permiso de acceso se mantiene únicamente en la memoria activa mientras navegas en
                esta pestaña y se limpia al cerrar sesión. Ningún archivo se modifica ni se envía a la
                papelera sin tu confirmación explícita.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-8 bg-[var(--paper)] border border-[var(--line)] p-5 sm:p-8">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Vista de archivos en Drive">
                <button
                  type="button"
                  role="tab"
                  aria-selected={scopeFilter === "muscari"}
                  onClick={() => setScopeFilter("muscari")}
                  className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                    scopeFilter === "muscari"
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                      : "border-[var(--line)] text-[var(--ink)] hover:border-[var(--ink)]"
                  }`}
                >
                  <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Carpeta {MUSCARI_FOLDER_NAME}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={scopeFilter === "all"}
                  onClick={() => setScopeFilter("all")}
                  className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                    scopeFilter === "all"
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                      : "border-[var(--line)] text-[var(--ink)] hover:border-[var(--ink)]"
                  }`}
                >
                  <span>Todo mi Drive</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <form onSubmit={handleSearchSubmit} className="flex items-center">
                  <label className="sr-only" htmlFor="drive-search-input">
                    Buscar archivos en Google Drive
                  </label>
                  <div className="relative flex items-center">
                    <Search
                      className="w-3.5 h-3.5 text-[var(--soft)] absolute left-3 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="drive-search-input"
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar por nombre…"
                      className="min-h-[40px] w-48 sm:w-56 border border-[var(--line)] bg-[var(--bg)] pl-9 pr-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    />
                  </div>
                </form>

                <button
                  type="button"
                  onClick={() => loadFiles()}
                  disabled={loadingFiles}
                  aria-label="Actualizar lista de Drive"
                  className="inline-flex items-center gap-1.5 min-h-[40px] border border-[var(--ink)] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loadingFiles ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  <span>Actualizar</span>
                </button>

                <label className="inline-flex items-center gap-1.5 min-h-[40px] bg-[var(--ink)] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg)] hover:bg-[var(--accent)] transition-colors cursor-pointer">
                  {uploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Subiendo…</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Subir archivo</span>
                    </>
                  )}
                  <input
                    ref={fileUploadRef}
                    type="file"
                    onChange={handleUploadChange}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {statusMessage && (
              <p className="mt-4 text-xs font-medium text-[var(--ink)] bg-[var(--blush)] px-3.5 py-2 border border-[var(--line)]" role="status">
                {statusMessage}
              </p>
            )}
            {actionError && (
              <p className="mt-4 text-xs font-medium text-[var(--accent)]" role="alert">
                {actionError}
              </p>
            )}

            {/* File list */}
            {loadingFiles && files.length === 0 ? (
              <div className="py-12 flex items-center justify-center gap-2 text-sm text-[var(--soft)]">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Consultando tu Google Drive…</span>
              </div>
            ) : files.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-serif-editorial text-2xl italic text-[var(--ink)]">
                  {scopeFilter === "muscari"
                    ? `Tu carpeta «${MUSCARI_FOLDER_NAME}» está lista`
                    : "No encontramos archivos con ese filtro"}
                </p>
                <p className="mt-2 text-sm text-[var(--soft)] max-w-[46ch] mx-auto">
                  Sube una fotografía de tu espacio o guarda una lámina desde «Diseña» o «Encargo»
                  para verla aquí.
                </p>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {files.map((item) => {
                  const isImg = isImageMimeType(item.mimeType);
                  const isFolder = isFolderMimeType(item.mimeType);
                  const safeLink = isSafeExternalUrl(item.webViewLink) ? item.webViewLink : undefined;
                  const modifiedLabel = item.modifiedTime
                    ? new Date(item.modifiedTime).toLocaleDateString("es-MX", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "";

                  return (
                    <article
                      key={item.id}
                      className="border border-[var(--line)] bg-[var(--bg)] p-4 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 shrink-0 border border-[var(--line)] bg-[var(--paper)] grid place-items-center text-[var(--accent)]">
                          {isFolder ? (
                            <FolderOpen className="w-5 h-5" aria-hidden="true" />
                          ) : isImg ? (
                            <FileImage className="w-5 h-5" aria-hidden="true" />
                          ) : (
                            <FileText className="w-5 h-5" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3
                            className="text-sm font-semibold text-[var(--ink)] truncate"
                            title={item.name}
                          >
                            {item.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-[var(--soft)]">
                            {isFolder ? "Carpeta" : formatDriveFileSize(item.size)}
                            {modifiedLabel ? ` · ${modifiedLabel}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-3">
                        {isImg && (
                          <button
                            type="button"
                            onClick={() => handleImportPhoto(item)}
                            disabled={importingFileId === item.id}
                            className="inline-flex items-center gap-1.5 bg-[var(--ink)] px-3 py-1.5 min-h-[34px] text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--bg)] hover:bg-[var(--accent)] disabled:opacity-60 transition-colors cursor-pointer"
                          >
                            {importingFileId === item.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                            ) : (
                              <Sparkles className="w-3 h-3" aria-hidden="true" />
                            )}
                            <span>Analizar espacio</span>
                          </button>
                        )}

                        {safeLink && (
                          <a
                            href={safeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 border border-[var(--line)] bg-[var(--paper)] px-2.5 py-1.5 min-h-[34px] text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            <span>Abrir</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setPendingRenameFile(item);
                            setRenameDraft(item.name);
                          }}
                          aria-label={`Renombrar ${item.name}`}
                          className="inline-flex items-center gap-1 border border-[var(--line)] bg-[var(--paper)] px-2.5 py-1.5 min-h-[34px] text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" aria-hidden="true" />
                          <span>Renombrar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPendingTrashFile(item)}
                          aria-label={`Mover ${item.name} a la papelera`}
                          className="inline-flex items-center gap-1 border border-[var(--line)] bg-[var(--paper)] px-2.5 py-1.5 min-h-[34px] text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--accent)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                          <span>Papelera</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Explicit Confirmation Modal: Rename Drive File */}
      {pendingRenameFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drive-rename-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !mutating) setPendingRenameFile(null);
          }}
        >
          <form
            onSubmit={confirmRename}
            className="relative w-full max-w-md bg-[var(--paper)] border border-[var(--ink)] p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={() => setPendingRenameFile(null)}
              disabled={mutating}
              aria-label="Cancelar"
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center text-[var(--ink)] hover:bg-[var(--blush)] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              Confirmar modificación
            </p>
            <h3 id="drive-rename-title" className="mt-1 font-serif-editorial text-2xl italic text-[var(--ink)]">
              Renombrar archivo en Google Drive
            </h3>
            <p className="mt-2 text-xs text-[var(--soft)]">
              Se actualizará el nombre de «{pendingRenameFile.name}» directamente en tu cuenta de
              Google Drive.
            </p>

            <label className="block mt-4">
              <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--soft)]">
                Nuevo nombre
              </span>
              <input
                type="text"
                required
                value={renameDraft}
                onChange={(e) => setRenameDraft(e.target.value)}
                className="mt-1 w-full min-h-[44px] border-b border-[var(--ink)] bg-transparent py-2 text-sm text-[var(--ink)] focus:outline-none"
              />
            </label>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingRenameFile(null)}
                disabled={mutating}
                className="min-h-[42px] border border-[var(--ink)] px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink)] hover:bg-[var(--blush)] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={mutating || !renameDraft.trim()}
                className="min-h-[42px] bg-[var(--ink)] px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg)] hover:bg-[var(--accent)] disabled:opacity-60 cursor-pointer"
              >
                {mutating ? "Guardando…" : "Confirmar cambio"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Explicit Confirmation Modal: Trash Drive File */}
      {pendingTrashFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drive-trash-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !mutating) setPendingTrashFile(null);
          }}
        >
          <div className="relative w-full max-w-md bg-[var(--paper)] border border-[var(--ink)] p-6 sm:p-7">
            <button
              type="button"
              onClick={() => setPendingTrashFile(null)}
              disabled={mutating}
              aria-label="Cancelar"
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center text-[var(--ink)] hover:bg-[var(--blush)] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              Confirmar acción en Drive
            </p>
            <h3 id="drive-trash-title" className="mt-1 font-serif-editorial text-2xl italic text-[var(--ink)]">
              ¿Mover a la papelera?
            </h3>
            <p className="mt-2 text-sm text-[var(--soft)] leading-relaxed">
              ¿Seguro que quieres mover <strong>«{pendingTrashFile.name}»</strong> a la papelera de
              tu Google Drive? Podrás restaurarlo desde Google Drive si lo necesitas.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingTrashFile(null)}
                disabled={mutating}
                className="min-h-[42px] border border-[var(--ink)] px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink)] hover:bg-[var(--blush)] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmTrash}
                disabled={mutating}
                className="min-h-[42px] bg-[var(--accent)] px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {mutating ? "Moviendo…" : "Confirmar y mover"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
