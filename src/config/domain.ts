import type { IssuePriority, IssueStatus } from "@/types/contracts";

/**
 * Domain configuration table.
 *
 * Keep organization-specific taxonomies (product lines, target modules,
 * issue categories) in this single config file so porting the public skeleton
 * to an internal environment requires editing only config + `.env`.
 */

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

export const DOMAIN_CONFIG = {
  appName: "AX Issue Portal",
  issueKeyPrefix: "AX",

  categories: [
    { value: "BUG", label: "Bug Report", description: "Unexpected error or regression" },
    { value: "INQUIRY", label: "Technical Inquiry", description: "Behavior or usage question" },
    { value: "FEATURE", label: "Enhancement", description: "New capability or workflow change" },
  ] satisfies SelectOption[],

  targetModules: [
    { value: "CORE_APP", label: "Core Application" },
    { value: "DATA_PIPELINE", label: "Data & AI Pipeline" },
    { value: "WEB_UI", label: "Web Portal / UI" },
    { value: "CLI_TOOLS", label: "CLI & Automation Tools" },
  ] satisfies SelectOption[],

  priorities: [
    { value: "LOW", label: "Low" },
    { value: "MEDIUM", label: "Medium" },
    { value: "HIGH", label: "High" },
    { value: "CRITICAL", label: "Critical" },
  ] satisfies Array<{ value: IssuePriority; label: string }>,
};

export const STATUS_META: Record<
  IssueStatus,
  { label: string; badgeClass: string }
> = {
  OPEN: {
    label: "Open",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  PROCESSING: {
    label: "AI Processing",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  PENDING_APPROVAL: {
    label: "Pending Approval",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  RESOLVED: {
    label: "Resolved",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  FAILED: {
    label: "Failed",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
};
