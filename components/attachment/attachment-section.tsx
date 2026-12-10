"use client";

import { useRef, useState, type ComponentProps, type SetStateAction } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AttachmentContext } from "@/components/attachment/attachment-context";
import PurchaseAttachmentComponent from "@/components/attachment/attachment-component";

interface MediaFormData { images: File[]; files: File[] }

interface AttachmentSectionProps {
  stepNumber?: number;
  description?: string;
  readOnly?: boolean;
  onFormDataChange?: (data: MediaFormData) => void;
  dataEdit?: ComponentProps<typeof PurchaseAttachmentComponent>["dataEdit"];
  onRemovedFileUrlsChange?: (urls: string[]) => void;
}

export default function AttachmentSection({
  stepNumber = 5,
  description = "Upload related files (Excel, Word, email, PDF, images).",
  readOnly = false,
  onFormDataChange = () => { },
  dataEdit = null,
  onRemovedFileUrlsChange = () => { },
}: AttachmentSectionProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [removedImgUrls, setRemovedImgUrls] = useState<string[]>([]);
  const [removedFileUrls, setRemovedFileUrls] = useState<string[]>([]);
  const removedFileUrlsRef = useRef<string[]>([]);

  const updateRemovedFileUrls = (value: SetStateAction<string[]>) => {
    const urls = typeof value === "function" ? value(removedFileUrlsRef.current) : value;
    removedFileUrlsRef.current = urls;
    setRemovedFileUrls(urls);
    onRemovedFileUrlsChange(urls);
  };

  return (
    <section className="bg-background rounded-md border p-4 shadow-xs">
      <div className="mb-3 flex w-full items-center justify-between gap-4 rounded-md">
        <button
          type="button"
          onClick={() => setCollapsed((previous) => !previous)}
          className="flex cursor-pointer items-center gap-2 text-left"
          aria-expanded={!collapsed}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#08356c] text-xs font-semibold text-white">
            {stepNumber}
          </span>
          <div>
            <span className="text-base font-bold text-[#08356c]">Attachment</span>
            <p className="text-xs text-slate-500">{description}</p>
          </div>
        </button>
      </div>

      <div
        className={cn(
          "flex flex-col gap-4 overflow-hidden transition-[max-height,opacity,transform] ease-out",
          collapsed
            ? "max-h-0 -translate-y-1 opacity-0 duration-300"
            : "max-h-[3000px] translate-y-0 opacity-100 duration-600"
        )}
      >
        <AttachmentContext.Provider value={{ setRemovedImgUrls, setRemovedFileUrls: updateRemovedFileUrls }}>
          <PurchaseAttachmentComponent
            embedded
            onFormDataChange={onFormDataChange}
            dataEdit={dataEdit}
            wfxArticleDetail={null}
            readOnly={readOnly}
            disabled={readOnly}
          />
        </AttachmentContext.Provider>
      </div>
      <span className="hidden" aria-hidden="true">{removedImgUrls.length + removedFileUrls.length}</span>
    </section>
  );
}
