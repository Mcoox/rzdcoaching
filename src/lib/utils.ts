import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function generateInvoiceNumber(sequence: number): string {
  const year = new Date().getFullYear();
  return `RZD-${year}-${String(sequence).padStart(4, "0")}`;
}

export const LEAD_STATUSES = [
  { value: "new", label: "New", color: "bg-blue-100 text-blue-800" },
  { value: "contacted", label: "Contacted", color: "bg-yellow-100 text-yellow-800" },
  { value: "qualified", label: "Qualified", color: "bg-purple-100 text-purple-800" },
  { value: "proposal", label: "Proposal Sent", color: "bg-orange-100 text-orange-800" },
  { value: "won", label: "Won", color: "bg-green-100 text-green-800" },
  { value: "lost", label: "Lost", color: "bg-red-100 text-red-800" },
];

export const SALE_STATUSES = [
  { value: "draft", label: "Draft", color: "bg-gray-100 text-gray-800" },
  { value: "confirmed", label: "Confirmed", color: "bg-blue-100 text-blue-800" },
  { value: "completed", label: "Completed", color: "bg-green-100 text-green-800" },
  { value: "cancelled", label: "Cancelled", color: "bg-red-100 text-red-800" },
];

export const INVOICE_STATUSES = [
  { value: "draft", label: "Draft", color: "bg-gray-100 text-gray-800" },
  { value: "sent", label: "Sent", color: "bg-blue-100 text-blue-800" },
  { value: "paid", label: "Paid", color: "bg-green-100 text-green-800" },
  { value: "overdue", label: "Overdue", color: "bg-red-100 text-red-800" },
  { value: "cancelled", label: "Cancelled", color: "bg-gray-100 text-gray-600" },
];

export const PRODUCT_CATEGORIES = [
  { value: "coaching", label: "Business Coaching" },
  { value: "training", label: "Team Training" },
  { value: "learnership", label: "Learnerships" },
  { value: "materials", label: "Training Materials" },
  { value: "accredited", label: "Accredited Courses" },
];

export function getStatusBadge(status: string, type: "lead" | "sale" | "invoice") {
  const statuses =
    type === "lead" ? LEAD_STATUSES : type === "sale" ? SALE_STATUSES : INVOICE_STATUSES;
  return statuses.find((s) => s.value === status) ?? { value: status, label: status, color: "bg-gray-100 text-gray-800" };
}
