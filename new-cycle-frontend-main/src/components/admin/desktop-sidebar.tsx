"use client";

import { useState } from "react";
import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { SidebarNav } from "./sidebar-nav";
import { UserSection } from "./user-section";
import type { User } from "@/types/user";
import { cn } from "@/lib/utils";

interface DesktopSidebarProps {
  user: User;
}

export function DesktopSidebar({ user }: DesktopSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "bg-background hidden h-screen flex-shrink-0 flex-col border-r transition-all duration-300 lg:sticky lg:top-0 lg:flex lg:self-start",
        isCollapsed ? "w-16" : "w-64",
      )}
    >
      <header
        className={cn(
          "flex items-center border-b transition-all",
          isCollapsed
            ? "justify-center px-2 py-4"
            : "justify-between px-4 py-4",
        )}
      >
        {!isCollapsed && (
          <Link href="/admin" className="flex items-center gap-2">
            <span className="text-sm font-bold">New Cycle</span>
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn("hover:bg-accent size-8 border-0")}
          aria-label={isCollapsed ? "Expandir sidebar" : "Recolher sidebar"}
        >
          {isCollapsed ? (
            <PanelLeftOpen className="size-5" />
          ) : (
            <PanelLeftClose className="size-5" />
          )}
        </Button>
      </header>

      <ScrollArea className="flex-1">
        <div className={cn("py-4", isCollapsed ? "px-2" : "px-4")}>
          <SidebarNav isCollapsed={isCollapsed} />
        </div>
      </ScrollArea>

      <Separator />
      <div className={cn("py-3", isCollapsed ? "px-2" : "px-4")}>
        <UserSection user={user} isCollapsed={isCollapsed} />
      </div>
    </aside>
  );
}
