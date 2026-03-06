"use client";

import { DesktopSidebar } from "./desktop-sidebar";
import { MobileSidebar } from "./mobile-sidebar";
import type { User } from "@/types/user";

interface AdminSidebarProps {
  user: User;
}

export function AdminSidebar({ user }: AdminSidebarProps) {
  return (
    <>
      <DesktopSidebar user={user} />
      <MobileSidebar user={user} />
    </>
  );
}
