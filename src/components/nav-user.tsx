"use client";

import * as React from "react";
import { ChevronsUpDown, LogOut, User } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth-client";
import { DashboardThemeToggle } from "@/components/dashboard-theme-toggle";
import Link from "next/link";
import { redirect } from "next/navigation";

export function NavUser({
  user,
}: {
  user: {
    name: string;
    email: string;
    avatar: string;
  };
}) {
  const { isMobile } = useSidebar();

  React.useEffect(() => {
    const syncHighlights = () => {
      const items = new Set<HTMLElement>();
      const highlights: HTMLElement[] = [];
      for (const h of document.querySelectorAll<HTMLElement>(
        '[data-nav-user-menu] [data-slot="item-highlight"]',
      )) {
        const el = h.parentElement;
        if (el) {
          if (!h.hasAttribute("data-leaving")) {
            items.add(el);
          }
          highlights.push(h);
          const prevBg = el.style.getPropertyValue("background-color");
          const prevPrio = el.style.getPropertyPriority("background-color");
          el.style.removeProperty("background-color");
          let nextBg = getComputedStyle(el).backgroundColor;
          if (prevBg) {
            el.style.setProperty("background-color", prevBg, prevPrio);
          }
          if (!nextBg || nextBg === "rgba(0, 0, 0, 0)" || nextBg === "transparent") {
            nextBg = getComputedStyle(el).getPropertyValue("--accent").trim();
          }
          h.style.setProperty("transition", "none", "important");
          if (nextBg) {
            h.style.backgroundColor = nextBg;
          }
          void getComputedStyle(h).backgroundColor;
        }
      }
      for (const el of document.querySelectorAll<HTMLElement>(
        "[data-nav-user-menu] [data-highlighted]",
      )) {
        items.add(el);
      }
      for (const el of items) {
        if (el.hasAttribute("data-highlighted")) {
          const hadExpanded = el.hasAttribute("aria-expanded");
          const prev = el.getAttribute("aria-expanded");
          el.setAttribute("aria-expanded", prev === "true" ? "false" : "true");
          if (hadExpanded && prev !== null) {
            el.setAttribute("aria-expanded", prev);
          } else {
            el.removeAttribute("aria-expanded");
          }
        } else {
          el.setAttribute("data-highlighted", "");
          queueMicrotask(() => {
            el.removeAttribute("data-highlighted");
          });
        }
      }
      if (highlights.length) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            for (const h of highlights) {
              h.style.removeProperty("transition");
            }
          });
        });
      }
    };

    const observer = new MutationObserver(syncHighlights);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild className="cursor-pointer">
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="rounded-lg">
                  {user.name
                    .split(" ")
                    .map((name) => name.charAt(0).toUpperCase())
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                <span className="truncate text-xs">{user.email}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            data-nav-user-menu=""
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="rounded-lg">
                    {user.name
                      .split(" ")
                      .map((name) => name.charAt(0).toUpperCase())
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-xs">{user.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/profile" className="cursor-pointer">
                  <User />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DashboardThemeToggle isMobile={isMobile} />
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={async () => {
                await authClient.signOut();
                redirect("/");
              }}
            >
              <LogOut />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
