import type { SortingState } from "@tanstack/react-table";
import clsx, { type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getInitials = (text: string) => {
  if (!text) return;
  const texts = text.split(" ");
  if (texts.length >= 2) {
    return `${texts[0][0]}${texts[1][0]}`.toUpperCase();
  }
  return text.substring(0, 2).toUpperCase();
};

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

export function convertSortingToBackendFormat(
  sorting: SortingState,
): Record<string, "asc" | "desc"> {
  if (!sorting || sorting.length === 0) {
    return {};
  }

  const sort = sorting[0];

  const fieldName = sort.id.charAt(0).toUpperCase() + sort.id.slice(1);
  const orderKey = `orderBy${fieldName}`;
  const orderValue = sort.desc ? "desc" : "asc";

  return {
    [orderKey]: orderValue,
  };
}

export function formatPhone(phone: string): string {
  if (!phone) return "";

  const digits = phone.replace(/\D/g, "");

  if (digits.length === 11) {
    return digits.replace(/^(\d{2})(\d{1})(\d{4})(\d{4})$/, "($1) $2 $3-$4");
  } else if (digits.length === 10) {
    return digits.replace(/^(\d{2})(\d{4})(\d{4})$/, "($1) $2-$3");
  }

  return phone;
}

export function formatDate(date: string | null): string {
  if (!date) return "";

  // Parse the date string (handles ISO format YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss)
  const dateMatch = date.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (!dateMatch) {
    // Fallback to original behavior if format is unexpected
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  const [, year, month, day] = dateMatch;
  return `${day}/${month}/${year}`;
}
