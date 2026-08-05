import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "update_inquiry",
  title: "Update an inquiry",
  description:
    "Update the status and/or internal notes of a quote inquiry. Requires an admin account.",
  inputSchema: {
    id: z.string().describe("Inquiry id."),
    status: z.string().optional().describe("New status, e.g. 'new', 'in_progress', 'closed'."),
    notes: z.string().optional().describe("Internal notes to store on the inquiry."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async ({ id, status, notes }, ctx) => {
    if (!ctx.isAuthenticated())
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    if (status === undefined && notes === undefined)
      return {
        content: [{ type: "text", text: "Provide status and/or notes to update." }],
        isError: true,
      };
    const supabase = supabaseForUser(ctx);
    const patch: Record<string, string> = {};
    if (status !== undefined) patch['status'] = status;
    if (notes !== undefined) patch['notes'] = notes;
    const { data, error } = await supabase
      .from("inquiries")
      .update(patch)
      .eq("id", id)
      .select("id,status,notes");
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data?.length)
      return {
        content: [{ type: "text", text: "No inquiry updated — check the id and your permissions." }],
        isError: true,
      };
    return {
      content: [{ type: "text", text: JSON.stringify(data[0]) }],
      structuredContent: { inquiry: data[0] },
    };
  },
});
