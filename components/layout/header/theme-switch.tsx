"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { MoonIcon, SunIcon } from "lucide-react";

export default function ThemeSwitch() {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-pressed={isDark}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={
        " cursor-pointer relative inline-flex h-6 w-12 items-center rounded-full transition-colors duration-500 ease-in-out focus:outline-none " +
        (isDark ? "bg-[#08356c]" : "bg-gray-300")
      }
      style={{ minWidth: 48 }}
    >
      <span
        className={
          "cursor-pointer relative inline-flex h-5 w-5 transform items-center justify-center rounded-full bg-white shadow transition-transform duration-500 ease-in-out will-change-transform " +
          (isDark ? "translate-x-6 border border-[#08356c]" : "translate-x-1 border border-gray-300")
        }
      >
        <SunIcon
          className={
            "absolute h-3.5 w-3.5  transition-opacity duration-300 ease-in-out " +
            (isDark ? "opacity-0" : "opacity-100")
          }
        />
        <MoonIcon
          className={
            "absolute h-3.5 w-3.5 text-[#08356c] transition-opacity duration-300 ease-in-out " +
            (isDark ? "opacity-100" : "opacity-0")
          }
        />
      </span>

      <span className="sr-only">Toggle theme</span>
    </button>
  );
}
