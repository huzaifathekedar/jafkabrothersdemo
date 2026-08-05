import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_products",
  title: "List products",
  description:
    "List published glove products, optionally filtered by category slug or a name/material search term.",
  inputSchema: {
    category_slug: z.string().optional().describe("Category slug to filter by."),
    search: z.string().optional().describe("Text to match against product name."),
    limit: z.number().int().optional().describe("Maximum rows to return (default 25)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ category_slug, search, limit }, ctx) => {
    const supabase = supabaseForUser(ctx);

    let categoryId: string | null = null;
    if (category_slug) {
      const { data: cat, error: catError } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", category_slug)
        .maybeSingle();
      if (catError) return { content: [{ type: "text", text: catError.message }], isError: true };
      if (!cat)
        return {
          content: [{ type: "text", text: `No category with slug "${category_slug}".` }],
          isError: true,
        };
      categoryId = cat.id as string;
    }

    let query = supabase
      .from("products")
      .select(
        "id,name,slug,category_id,short_description,material,moq,lead_time,is_featured,is_new,out_of_stock,is_published",
      )
      .order("sort_order", { ascending: true })
      .limit(Math.min(Math.max(limit ?? 25, 1), 100));

    if (categoryId) query = query.eq("category_id", categoryId);
    if (search) query = query.ilike("name", `%${search}%`);

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data) }],
      structuredContent: { products: data ?? [] },
    };
  },
});
