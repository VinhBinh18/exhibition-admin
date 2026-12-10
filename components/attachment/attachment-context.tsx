"use client";

import { createContext } from "react";

export interface AttachmentContextType {
  setRemovedImgUrls: React.Dispatch<React.SetStateAction<string[]>>;
  setRemovedFileUrls: React.Dispatch<React.SetStateAction<string[]>>;
}

export const AttachmentContext = createContext<AttachmentContextType>({
  setRemovedImgUrls: () => {},
  setRemovedFileUrls: () => {}
});
