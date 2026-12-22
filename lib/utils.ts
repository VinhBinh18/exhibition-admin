import { Metadata } from "next";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import * as d3 from "d3-color";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateAvatarFallback(string: string) {
  const names = string.split(" ").filter((name: string) => name);
  const mapped = names.map((name: string) => name.charAt(0).toUpperCase());

  return mapped.join("");
}

export function generateMeta({
  title,
  description,
  canonical
}: {
  title: string;
  description: string;
  canonical: string;
}): Metadata {
  return {
    title: `Exhibition Admin Dashboard - ${title}`,
    description: description,
    metadataBase: new URL(`${process.env.BASE_URL}`),
    alternates: {
      canonical: `/dashboard${canonical}`
    },
    openGraph: {
      images: [`/admin.jpg`]
    }
  };
}

export function getHSLValue(hex: string): string {
  return d3.color(hex)!.formatHsl().slice(4, -1).replaceAll(",", "");
}

// a function to get the first letter of the first and last name of names
export const getInitials = (fullName: string) => {
  const nameParts = fullName.split(" ");
  const firstNameInitial = nameParts[0].charAt(0).toUpperCase();
  const lastNameInitial = nameParts[1].charAt(0).toUpperCase();
  return `${firstNameInitial}${lastNameInitial}`;
};

export function parseJWT<T = Record<string, any>>(token: string): T | null {
  if (!token) return null;

  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((char) => '%' + ('00' + char.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    return JSON.parse(jsonPayload) as T;
  } catch (error) {
    console.error('Invalid JWT:', error);
    return null;
  }
}

export interface MaterialLineWithId {
  id?: string;
  [key: string]: unknown;
}

export interface MaterialJsonSectionsForIdRandomize {
  fabric?: MaterialLineWithId[];
  sewingTrim?: MaterialLineWithId[];
  packingTrim?: MaterialLineWithId[];
  pt?: MaterialLineWithId[];
  embroidery?: MaterialLineWithId[];
  washing?: MaterialLineWithId[];
  [key: string]: unknown;
}

const MATERIAL_SECTION_KEYS = [
  "fabric",
  "sewingTrim",
  "packingTrim",
  "pt",
  "embroidery",
  "washing",
] as const;

export function createRandomLineId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Object in → object out. Re-randomize `id` per line in fabric/sewingTrim/packingTrim/pt/embroidery;
 * remap childrenVariantOf to new parent ids when present.
 */
export function randomizeMaterialLineIds(
  materialJson: MaterialJsonSectionsForIdRandomize
): MaterialJsonSectionsForIdRandomize {
  const idMap = new Map<string, string>();
  for (const key of MATERIAL_SECTION_KEYS) {
    const rows = materialJson[key];
    if (!Array.isArray(rows)) continue;
    for (const row of rows) {
      const record = row as Record<string, unknown>;
      const oldId = String(record.id ?? record.Id ?? "").trim();
      if (!oldId || idMap.has(oldId)) continue;
      idMap.set(oldId, createRandomLineId());
    }
  }

  const next: MaterialJsonSectionsForIdRandomize = { ...materialJson };
  for (const key of MATERIAL_SECTION_KEYS) {
    const rows = materialJson[key];
    if (!Array.isArray(rows)) continue;
    next[key] = rows.map((row) => {
      const { Id, InternalCostingId, internalCostingId, ...rest } = row as Record<
        string,
        unknown
      > & { id?: string };
      const oldId = String(rest.id ?? Id ?? "").trim();
      const newId = (oldId && idMap.get(oldId)) || createRandomLineId();
      const parentRaw = rest.childrenVariantOf ?? rest.ChildrenVariantOf;
      const parentId = String(parentRaw ?? "").trim();
      const remappedParent =
        parentId && idMap.has(parentId) ? idMap.get(parentId)! : null;
      return {
        ...rest,
        id: newId,
        childrenVariantOf: remappedParent,
        ChildrenVariantOf: remappedParent,
      };
    });
  }

  return next;
}

/** Parse API MaterialJson (flat array, nested sections, or JSON string) then re-randomize line `id`s only. */
export function randomizeMaterialJsonLineIds(
  materialJson: unknown
): MaterialJsonSectionsForIdRandomize | unknown[] | null {
  if (materialJson == null) return null;
  try {
    const parsed =
      typeof materialJson === "string" ? (JSON.parse(materialJson) as unknown) : materialJson;
    if (Array.isArray(parsed)) {
      const idMap = new Map<string, string>();
      for (const row of parsed) {
        if (!row || typeof row !== "object" || Array.isArray(row)) continue;
        const record = row as Record<string, unknown>;
        const oldId = String(record.id ?? record.Id ?? "").trim();
        if (!oldId || idMap.has(oldId)) continue;
        idMap.set(oldId, createRandomLineId());
      }
      return parsed.map((row) => {
        if (!row || typeof row !== "object" || Array.isArray(row)) return row;
        const { Id, InternalCostingId, internalCostingId, ...rest } =
          row as Record<string, unknown>;
        const oldId = String(rest.id ?? Id ?? "").trim();
        const newId = (oldId && idMap.get(oldId)) || createRandomLineId();
        const parentRaw = rest.childrenVariantOf ?? rest.ChildrenVariantOf;
        const parentId = String(parentRaw ?? "").trim();
        const remappedParent =
          parentId && idMap.has(parentId) ? idMap.get(parentId)! : null;
        return {
          ...rest,
          id: newId,
          childrenVariantOf: remappedParent,
          ChildrenVariantOf: remappedParent,
        };
      });
    }
    if (!parsed || typeof parsed !== "object") return null;
    return randomizeMaterialLineIds(parsed as MaterialJsonSectionsForIdRandomize);
  } catch {
    return null;
  }
}

export interface LdpDestinationWithId {
  destinationId?: string | null;
  [key: string]: unknown;
}

/**
 * Upgrade version / new IC insert: assign fresh destinationId per LDP destination row
 * (avoid PK clash with source costsheet). All other fields unchanged.
 */
export function regenerateLdpDestinationIds<T extends LdpDestinationWithId>(
  destinations: T[]
): T[] {
  return destinations.map((row) => ({
    ...row,
    destinationId: createRandomLineId()
  }));
}

/** Parse LdpCostJson (array or JSON string) then re-randomize `destinationId` only. */
export function randomizeLdpCostJson(ldpCostJson: unknown): LdpDestinationWithId[] | null {
  if (ldpCostJson == null) return null;
  try {
    const parsed =
      typeof ldpCostJson === "string" ? (JSON.parse(ldpCostJson) as unknown) : ldpCostJson;
    if (!Array.isArray(parsed)) return null;
    return regenerateLdpDestinationIds(
      parsed.filter((row) => row && typeof row === "object" && !Array.isArray(row)) as LdpDestinationWithId[]
    );
  } catch {
    return null;
  }
}


/**
 * Chuyển đổi Simple Library Name thành Simple Library Code
 * Ví dụ:
 * - "Status" -> "STATUS"
 * - "Hai Binh" -> "HAI_BINH"
 * - "Simple Library" -> "SIMPLE_LIBRARY"
 */
export const generateCodeFromName = (name: string): string => {
  if (!name || !name.trim()) return "";
  
  return (
    name
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "_") // Thay thế khoảng trắng bằng dấu gạch dưới
      .replace(/[^\w]/g, "") // Loại bỏ ký tự đặc biệt
  );
};
