import type { FileUploadInitialItem } from "./file-upload";

/** JSON shape sent as WFXFileJSON in save payload (mirrors WFX article detail attachment fields). */
export interface WfxFileJsonPayload {
  Pictures: any[];
  DocumentsLarge: any[];
  DocumentsTechpack: any[];
}

function normalizeWfxDocumentList(items: any[] | undefined): any[] {
  if (!items?.length) return [];
  return items
    .filter((item) => item.FilePath || item.FileName)
    .map((item) => ({
      FilePath: item.FilePath ?? "",
      FileName: item.FileName ?? ""
    }));
}

/** Build attachment object from WFX article detail for payload. */
export function buildWfxFileJsonPayload(
  wfx?: any | null
): WfxFileJsonPayload {
  return {
    Pictures: normalizeWfxDocumentList(wfx?.Pictures),
    DocumentsLarge: normalizeWfxDocumentList(wfx?.DocumentsLarge),
    DocumentsTechpack: normalizeWfxDocumentList(wfx?.DocumentsTechpack)
  };
}

/** Stringify WFX attachments for `WFXFileJSON` field on save. */
export function buildWfxFileJsonString(wfx?: any | null): string {
  return JSON.stringify(buildWfxFileJsonPayload(wfx));
}

/** Parse `wfxFiles` from purchase info (object or JSON string from WFXFileJSON). */
export function parseWfxFilesPayload(wfxFiles: unknown): WfxFileJsonPayload | null {
  if (!wfxFiles) return null;

  if (typeof wfxFiles === "string") {
    try {
      const parsed = JSON.parse(wfxFiles) as WfxFileJsonPayload;
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }

  if (typeof wfxFiles === "object") {
    return wfxFiles as WfxFileJsonPayload;
  }

  return null;
}

/** Map saved `wfxFiles` (WFXFileJSON) → initial lists for upload components (read-only). */
export function mapWfxFilesPayloadToInitial(wfxFiles: unknown): {
  images: FileUploadInitialItem[];
  files: FileUploadInitialItem[];
} {
  const payload = parseWfxFilesPayload(wfxFiles);
  if (!payload) {
    return { images: [], files: [] };
  }

  const large = payload.DocumentsLarge ?? [];
  const techpack = payload.DocumentsTechpack ?? [];

  return {
    images: mapWfxDocumentList(payload.Pictures, 0),
    files: [
      ...mapWfxDocumentList(large, 0),
      ...mapWfxDocumentList(techpack, large.length)
    ]
  };
}

function mapWfxDocumentList(
  items: any[] | undefined,
  startOrder: number
): FileUploadInitialItem[] {
  if (!items?.length) return [];
  return items.map((item, index) => ({
    FilePath: item.FilePath,
    FileName: item.FileName,
    url: item.FilePath,
    title: item.FileName,
    isWfx: true,
    SortOrder: startOrder + index + 1
  }));
}

/** Pictures → image upload initial list (read-only WFX). */
export function mapWfxPicturesToInitial(
  wfx?: any | null
): FileUploadInitialItem[] {
  return mapWfxDocumentList(wfx?.Pictures, 0);
}

/** DocumentsLarge + DocumentsTechpack → file upload initial list (read-only WFX). */
export function mapWfxDocumentsToInitial(
  wfx?: any | null
): FileUploadInitialItem[] {
  const large = wfx?.DocumentsLarge ?? [];
  const techpack = wfx?.DocumentsTechpack ?? [];
  return [
    ...mapWfxDocumentList(large, 0),
    ...mapWfxDocumentList(techpack, large.length)
  ];
}
