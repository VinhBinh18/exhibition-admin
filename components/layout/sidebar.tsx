"use client";

import { Fragment, useEffect } from "react";
import Link from "next/link";
import { page_routes } from "@/lib/routes-config";
import { ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTranslations } from '@/hooks/use-translations';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sidebar as SidebarContainer,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar
} from "@/components/ui/sidebar";
import Icon from "@/components/icon";
import Logo from "@/components/layout/logo";
import { useIsTablet } from "@/hooks/use-mobile";

const isRouteActive = (pathname: string, href?: string) => {
  if (!href) return false;

  return pathname === href || pathname.startsWith(`${href}/`);
};

export default function Sidebar() {
  const pathname = usePathname();
  const { setOpen, setOpenMobile, isMobile } = useSidebar();
  const isTablet = useIsTablet();
  const t = useTranslations('sidebar');

  useEffect(() => {
    if (isMobile) setOpenMobile(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    setOpen(!isTablet);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTablet]);

  return (
    <SidebarContainer collapsible="icon" variant="floating" className="bg-background">
      <SidebarHeader className="items-center justify-center pt-3 transition-all group-data-[collapsible=icon]:pt-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="rounded-none group-data-[collapsible=icon]:px-0!">
                  <Logo />
                  <div className="truncate font-semibold group-data-[collapsible=icon]:hidden">
                    Châu Trương Lê
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="overflow-hidden">
        <ScrollArea className="h-full">
          {page_routes.map((route, key) => (
            <SidebarGroup key={key}>
              <SidebarGroupLabel className="text-xs tracking-wider uppercase">
                {t(route.title)}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  {route.items.map((item, key) => {
                    if (!item) return null; // Skip null items

                    return (
                      <SidebarMenuItem key={key}>
                        {item.items?.length ? (
                          <Fragment>
                            <div className="hidden group-data-[collapsible=icon]:block">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <SidebarMenuButton tooltip={t(item.title)}>
                                    {item.icon && (
                                      <Icon
                                        name={item.icon}
                                        className="text-muted-foreground size-4"
                                      />
                                    )}
                                    <span>{t(item.title)}</span>
                                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                  </SidebarMenuButton>
                                </DropdownMenuTrigger>
                                {item.items?.length ? (
                                  <DropdownMenuContent
                                    side={isMobile ? "bottom" : "right"}
                                    align={isMobile ? "end" : "start"}
                                    className="min-w-48 rounded-lg">
                                    <DropdownMenuLabel>{t(item.title)}</DropdownMenuLabel>
                                    {item.items.filter((subItem): subItem is NonNullable<typeof subItem> => subItem !== null).map((subItem) => (
                                      <DropdownMenuItem asChild key={subItem.title}>
                                        <a href={subItem.href}>{t(subItem.title)}</a>
                                      </DropdownMenuItem>
                                    ))}
                                  </DropdownMenuContent>
                                ) : null}
                              </DropdownMenu>
                            </div>
                            <Collapsible className="group/collapsible block group-data-[collapsible=icon]:hidden">
                              <CollapsibleTrigger asChild>
                                <SidebarMenuButton tooltip={t(item.title)}>
                                  {item.icon && (
                                    <Icon name={item.icon} className="text-muted-foreground size-4" />
                                  )}
                                  <span>{t(item.title)}</span>
                                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-[collapsible=icon]:rotate-90" />
                                </SidebarMenuButton>
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                <SidebarMenuSub>
                                  {item.items.filter((subItem): subItem is NonNullable<typeof subItem> => subItem !== null).map((subItem, key) => (
                                    <SidebarMenuSubItem key={key}>
                                      <SidebarMenuSubButton
                                        isActive={isRouteActive(pathname, subItem.href)}
                                        asChild>
                                        <Link
                                          href={subItem.href || ""}
                                          target={subItem.newTab ? "_blank" : ""}>
                                          {subItem.icon && (
                                            <Icon
                                              name={subItem.icon}
                                              className="text-muted-foreground size-4"
                                            />
                                          )}
                                          <span>{t(subItem.title)}</span>
                                        </Link>
                                      </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                  ))}
                                </SidebarMenuSub>
                              </CollapsibleContent>
                            </Collapsible>
                          </Fragment>
                        ) : (
                          <SidebarMenuButton
                            asChild
                            tooltip={t(item.title)}
                            isActive={isRouteActive(pathname, item.href)}>
                            <Link href={item.href || ""} target={item.newTab ? "_blank" : ""}>
                              {item.icon && (
                                <Icon name={item.icon} className="text-muted-foreground size-4" />
                              )}
                              <span>{t(item.title)}</span>
                            </Link>
                          </SidebarMenuButton>
                        )}
                        {item.isComing ? (
                          <SidebarMenuBadge className="opacity-50">Coming</SidebarMenuBadge>
                        ) : null}
                        {item.isNew ? (
                          <SidebarMenuBadge className="text-green-500 dark:text-green-200">
                            New
                          </SidebarMenuBadge>
                        ) : null}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </ScrollArea>
      </SidebarContent>
    </SidebarContainer>
  );
}
