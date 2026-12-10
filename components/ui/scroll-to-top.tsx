"use client";

import { ArrowUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export default function ScrollToTopButton({ threshold = 100 }: { threshold?: number }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  const handleScrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      className="fixed bottom-24 right-6 z-[60] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[linear-gradient(168.1deg,_#43CECD_14.73%,_#1F6DB7_151.29%)] text-white shadow-lg transition-opacity hover:opacity-90"
      aria-label="Scroll to top"
      title="Scroll to top">
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}

