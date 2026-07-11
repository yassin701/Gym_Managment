import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function calculateExpirationDate(dateString) {
  const date = new Date(dateString);
  date.setMonth(date.getMonth() + 1);
  return date.toISOString().split("T")[0];
}

export function getBillingMonthString(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString("en-US", { month: "long", year: "numeric" });
}
