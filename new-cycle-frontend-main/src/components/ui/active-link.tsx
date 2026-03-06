"use client";

import { cn } from "@/lib/utils";
import type { LinkProps } from "next/link";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Typography } from "./typography";

interface ActiveLinkProps extends LinkProps {
  children: ReactNode;
  className?: string;
  variant?: "default" | "simple";
  activeStyle?: "color" | "underline";
}

export function ActiveLink({
  children,
  href,
  className,
  variant = "default",
  activeStyle = "color",
  ...props
}: ActiveLinkProps) {
  const linkPath = (typeof href === "string" ? href : href.pathname) ?? "";
  const pathname = usePathname();
  const normalizePath = (path: string) => {
    if (!path) return "/";
    const pathnameOnly = path.split(/[?#]/)[0] ?? "/";
    const normalized = pathnameOnly.replace(/\/+$/, "");
    return normalized === "" ? "/" : normalized;
  };

  const normalizedPathname = normalizePath(pathname);
  const normalizedLinkPath = normalizePath(linkPath);
  const isActive = normalizedPathname === normalizedLinkPath;

  const variantStyles = {
    default: "text-lg font-bold uppercase",
    simple: "text-sm font-normal normal-case",
  };

  const activeStyleClasses = {
    color: {
      hover: "hover:text-sky-700 focus:text-sky-700",
      active: "text-sky-700",
    },
    underline: {
      hover: "hover:underline focus:underline",
      active: "underline",
    },
  };

  return (
    <Link href={href} {...props}>
      <Typography
        variant="span"
        className={cn(
          variantStyles[variant],
          activeStyleClasses[activeStyle].hover,
          isActive && activeStyleClasses[activeStyle].active,
          className,
        )}
        font={"raleway"}
      >
        {children}
      </Typography>
    </Link>
  );
}
