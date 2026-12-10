"use client";

import * as React from "react";
import { PanelLeftIcon } from "lucide-react";

import { useSidebar } from "@/components/ui/sidebar";
import Search from "@/components/layout/header/search";
import UserMenu from "@/components/layout/header/user-menu";
import ThemeSwitch from "@/components/layout/header/theme-switch";
import Notifications from "@/components/layout/header/notifications";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/ui/language-switcher";

export default function Header() {
  const { toggleSidebar } = useSidebar();

  return (
    <div className="sticky top-0 z-50 flex flex-col">
      <header className="bg-background/50 flex h-14 items-center gap-3 px-4 backdrop-blur-xl lg:h-[60px] border-b mb-4">
        <Button
          onClick={toggleSidebar}
          size="icon"
          variant="outline"
          className="flex md:hidden lg:flex">
          <PanelLeftIcon />
        </Button>
        <div className="flex-1">
          <Search />
        </div>

        <div className="flex items-center divide-x">
          <div className="px-2">
            <Notifications />
          </div>
          <div className="px-2">
            <ThemeSwitch />
          </div>
          <div className="px-2">
            <LanguageSwitcher />
          </div>
          <div className="pl-2">
            <UserMenu />
          </div>
        </div>
      </header>
    </div>
  );
}
