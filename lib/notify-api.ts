import { toast } from "sonner";

export const readJsonSafe = async (response: Response) => {
  try {
    return await response.json();
  } catch {
    return {};
  }
};

export const apiMessage = (body: unknown, fallback: string) => {
  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return fallback;
};

export const toastApiFail = (message: string) => {
  toast.error(message);
};
