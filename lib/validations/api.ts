import { z } from "zod";

export const companySetupSchema = z.object({
  name: z.string().min(1, "Company name is required"),
  industry: z.string().min(1, "Industry is required"),
  website: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  stage: z.string().min(1, "Stage is required"),
  country: z.string().min(1, "Country is required"),
  teamSize: z.string().min(1, "Team size is required"),
});

export const competitorAddSchema = z.object({
  name: z.string().min(1, "Competitor name is required"),
  domain: z.string().min(1, "Domain is required"),
  description: z.string().optional(),
});

export const watchlistAddSchema = z.object({
  watchlistId: z.string().min(1, "Watchlist ID is required"),
  competitorId: z.string().min(1, "Competitor ID is required"),
});

export const watchlistRemoveSchema = z.object({
  watchlistId: z.string().min(1, "Watchlist ID is required"),
  competitorId: z.string().min(1, "Competitor ID is required"),
});

export const notificationPreferencesSchema = z.object({
  emailAlerts: z.boolean().optional(),
  pushAlerts: z.boolean().optional(),
  weeklyDigest: z.boolean().optional(),
});
