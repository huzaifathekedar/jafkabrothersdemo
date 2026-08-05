import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_inquiries",
  title: "List quote inquiries",
  description:
    "List B2B quote requests and contact inquiries. Requires an admin account; other users see nothing.",
  inputSchema: {
    status: z.string().optional().describe("Filter by status, e.g. 'new', 'in_progress', 'closed'."),
    limit: z.number().int().optional().describe("Maximum rows to return (default 25)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ status, limit }, ctx) => {
    if (!ctx.isAuthenticated())
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    const supabase = supabaseForUser(ctx);
    let query = supabase
      .from("inquiries")
      .select(
        "id,type,name,company,email,phone,country,quantity,message,product_name,status,created_at",
      )
      .order("created_at", { ascending: false })
      .limit(Math.min(Math.max(limit ?? 25, 1), 100));
    if (status) query = query.eq("status", status);
    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data) }],
      structuredContent: { inquiries: data ?? [] },
    };
  },
});
