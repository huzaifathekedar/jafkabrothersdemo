import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listCategoriesTool from "./tools/list-categories";
import listProductsTool from "./tools/list-products";
import getProductTool from "./tools/get-product";
import listInquiriesTool from "./tools/list-inquiries";
import updateInquiryTool from "./tools/update-inquiry";

// The OAuth issuer must be the direct Supabase host; the project ref is the only
// value that survives publish unchanged.
const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? "project-ref-unset";

export default defineMcp({
  name: "jafka-global-gateway",
  title: "Jafka Global Gateway",
  version: "0.1.0",
  instructions:
    "Tools for the JAFKA Brothers B2B safety-glove site. Browse product categories and product specifications, and (for admin accounts) review and update incoming quote inquiries.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [
    listCategoriesTool,
    listProductsTool,
    getProductTool,
    listInquiriesTool,
    updateInquiryTool,
  ] as unknown as Parameters<typeof defineMcp>[0]["tools"],
});
