import { z } from "zod";
import { DOMAIN_CONFIG } from "@/config/domain";
import { ISSUE_PRIORITIES, ISSUE_STATUSES } from "@/types/contracts";

const categoryValues = DOMAIN_CONFIG.categories.map((c) => c.value) as [
  string,
  ...string[],
];
const targetModuleValues = DOMAIN_CONFIG.targetModules.map((m) => m.value) as [
  string,
  ...string[],
];

export const createIssueSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(160),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000),
  category: z.enum(categoryValues),
  targetModule: z.enum(targetModuleValues),
  priority: z.enum(ISSUE_PRIORITIES).default("MEDIUM"),
  reproSteps: z.string().trim().max(4000).optional().or(z.literal("")),
  expectedResult: z.string().trim().max(2000).optional().or(z.literal("")),
  actualResult: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type CreateIssueInput = z.infer<typeof createIssueSchema>;

export const aiCallbackSchema = z.object({
  issueId: z.string().min(1),
  status: z.enum(ISSUE_STATUSES),
  aiSummary: z.string().max(4000).optional(),
  aiProposedAction: z.string().max(4000).optional(),
  externalTicketId: z.string().max(120).optional(),
  commentBody: z.string().max(5000).optional(),
});
