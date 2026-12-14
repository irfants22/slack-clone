import { z } from "zod";

export const updateWorkspaceSchema = z.object({
  name: z.string().trim().min(1, "Workspace name is required.").min(3, "Workspace name must be at least 3 characters."),
});

export type UpdateWorkspaceFormValues = z.infer<typeof updateWorkspaceSchema>;