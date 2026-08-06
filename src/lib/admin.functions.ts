import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function handleError(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

async function callerIsAdmin(
  supabase: { from: (table: "user_roles") => any },
  userId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  return Boolean(data);
}

function clean<T extends Record<string, unknown>>(obj: T): T {
  const out = { ...obj };
  for (const key of Object.keys(out)) {
    if (out[key] === undefined) delete out[key];
  }
  return out;
}

// Products
const productSchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string().uuid().nullable().default(null),
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/i),
  short_description: z.string().nullable().default(null),
  description: z.string().nullable().default(null),
  images: z.array(z.string()).default([]),
  video_url: z.string().nullable().default(null),
  material: z.string().nullable().default(null),
  sizes: z.array(z.string()).default([]),
  colors: z.array(z.string()).default([]),
  thickness: z.string().nullable().default(null),
  weight: z.string().nullable().default(null),
  certifications: z.array(z.string()).default([]),
  packaging: z.string().nullable().default(null),
  moq: z.string().nullable().default(null),
  lead_time: z.string().nullable().default(null),
  manufacturing_capacity: z.string().nullable().default(null),
  export_countries: z.array(z.string()).default([]),
  oem_available: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  is_new: z.boolean().default(false),
  out_of_stock: z.boolean().default(false),
  is_published: z.boolean().default(true),
  sort_order: z.number().default(0),
});

export const upsertProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => productSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { id, ...rest } = clean(data);
    if (id) {
      const { error } = await context.supabase.from("products").update(rest).eq("id", id);
      handleError(error);
      return { id };
    }
    const { data: inserted, error } = await context.supabase.from("products").insert(rest).select("id").single();
    handleError(error);
    return { id: inserted!.id };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    handleError(error);
    return { success: true };
  });

// Categories
const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/i),
  description: z.string().nullable().default(null),
  image_url: z.string().nullable().default(null),
  sort_order: z.number().default(0),
});

export const upsertCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => categorySchema.parse(data))
  .handler(async ({ data, context }) => {
    const { id, ...rest } = clean(data);
    if (id) {
      const { error } = await context.supabase.from("categories").update(rest).eq("id", id);
      handleError(error);
      return { id };
    }
    const { data: inserted, error } = await context.supabase.from("categories").insert(rest).select("id").single();
    handleError(error);
    return { id: inserted!.id };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("categories").delete().eq("id", data.id);
    handleError(error);
    return { success: true };
  });

// Inquiries
const inquiryStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.string().min(1),
  notes: z.string().nullable().default(null),
});

export const updateInquiry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => inquiryStatusSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { id, ...rest } = clean(data);
    const { error } = await context.supabase.from("inquiries").update(rest).eq("id", id);
    handleError(error);
    return { success: true };
  });

export const deleteInquiry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("inquiries").delete().eq("id", data.id);
    handleError(error);
    return { success: true };
  });

// Site settings
const settingsSchema = z.record(z.string(), z.string().nullable());

export const updateSiteSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => settingsSchema.parse(data))
  .handler(async ({ data, context }) => {
    const entries = Object.entries(data).map(([key, value]) => ({ key, value }));
    const { error } = await context.supabase.from("site_settings").upsert(entries, { onConflict: "key" });
    handleError(error);
    return { success: true };
  });

// Content tables
const contentTableSchema = z.enum([
  "testimonials",
  "faqs",
  "gallery_items",
  "industries",
  "certifications",
  "blog_posts",
]);

const contentSchemas: Record<z.infer<typeof contentTableSchema>, z.ZodType<Record<string, unknown>>> = {
  testimonials: z.object({
    id: z.string().uuid().optional(),
    client_name: z.string().min(1),
    company: z.string().nullable().default(null),
    country: z.string().nullable().default(null),
    quote: z.string().min(1),
    avatar_url: z.string().nullable().default(null),
    sort_order: z.number().default(0),
  }),
  faqs: z.object({
    id: z.string().uuid().optional(),
    question: z.string().min(1),
    answer: z.string().min(1),
    sort_order: z.number().default(0),
  }),
  gallery_items: z.object({
    id: z.string().uuid().optional(),
    title: z.string().nullable().default(null),
    category: z.string().min(1).default("factory"),
    image_url: z.string().min(1),
    sort_order: z.number().default(0),
  }),
  industries: z.object({
    id: z.string().uuid().optional(),
    name: z.string().min(1),
    description: z.string().nullable().default(null),
    icon: z.string().nullable().default(null),
    image_url: z.string().nullable().default(null),
    sort_order: z.number().default(0),
  }),
  certifications: z.object({
    id: z.string().uuid().optional(),
    name: z.string().min(1),
    issuer: z.string().nullable().default(null),
    description: z.string().nullable().default(null),
    logo_url: z.string().nullable().default(null),
    pdf_url: z.string().nullable().default(null),
    sort_order: z.number().default(0),
  }),
  blog_posts: z.object({
    id: z.string().uuid().optional(),
    title: z.string().min(1),
    slug: z.string().min(1).regex(/^[a-z0-9-]+$/i),
    excerpt: z.string().nullable().default(null),
    content: z.string().nullable().default(null),
    cover_image: z.string().nullable().default(null),
    author: z.string().nullable().default(null),
    is_published: z.boolean().default(true),
  }),
};

export const upsertContentRow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        table: contentTableSchema,
        row: z.record(z.string(), z.any()),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const schema = contentSchemas[data.table];
    const parsed = schema.parse(data.row) as Record<string, any>;
    const { id, ...rest } = clean(parsed);
    if (id) {
      const { error } = await context.supabase.from(data.table).update(rest as any).eq("id", id as string);
      handleError(error);
      return { id };
    }
    const { data: inserted, error } = await context.supabase.from(data.table).insert(rest as any).select("id").single();
    handleError(error);
    return { id: inserted!.id };
  });

export const deleteContentRow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        table: contentTableSchema,
        id: z.string().uuid(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from(data.table).delete().eq("id", data.id);
    handleError(error);
    return { success: true };
  });

// Staff / roles
export const listStaff = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const isOwner = await callerIsAdmin(context.supabase, context.userId);
    if (!isOwner) throw new Error("Only admins can view staff.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: profiles, error: profilesError }, { data: roles, error: rolesError }] = await Promise.all([
      supabaseAdmin.from("profiles").select("id, full_name, email"),
      supabaseAdmin.from("user_roles").select("id, user_id, role"),
    ]);
    handleError(profilesError);
    handleError(rolesError);

    const roleMap = new Map<string, { roleId: string; role: string }[]>();
    for (const role of (roles ?? []) as { id: string; user_id: string; role: string }[]) {
      const list = roleMap.get(role.user_id) ?? [];
      list.push({ roleId: role.id, role: role.role });
      roleMap.set(role.user_id, list);
    }

    return (profiles ?? []).map((p: { id: string; full_name: string | null; email: string | null }) => ({
      user_id: p.id,
      full_name: p.full_name,
      email: p.email,
      roles: roleMap.get(p.id) ?? [],
    }));
  });

const roleSchema = z.object({
  user_id: z.string().uuid(),
  role: z.enum(["admin", "sales", "product_manager", "content_editor"]),
});

export const assignRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => roleSchema.parse(data))
  .handler(async ({ data, context }) => {
    const isOwner = await callerIsAdmin(context.supabase, context.userId);
    if (!isOwner) throw new Error("Only admins can manage roles.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("user_roles").insert({
      user_id: data.user_id,
      role: data.role,
    });
    handleError(error);
    return { success: true };
  });

export const removeRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const isOwner = await callerIsAdmin(context.supabase, context.userId);
    if (!isOwner) throw new Error("Only admins can manage roles.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("user_roles").delete().eq("id", data.id);
    handleError(error);
    return { success: true };
  });

// Account management
const updateProfileSchema = z.object({
  full_name: z.string().min(2).max(100),
});

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => updateProfileSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({ full_name: data.full_name })
      .eq("id", context.userId);
    handleError(error);
    return { success: true };
  });

const updateEmailSchema = z.object({
  email: z.string().email(),
});

export const updateEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => updateEmailSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(context.userId, {
      email: data.email,
    });
    if (error) throw new Error(error.message);
    return { success: true };
  });

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

export const changePassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => changePasswordSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Verify current password by attempting a sign-in with the existing email claim.
    const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(context.userId);
    if (userError || !userData.user?.email) throw new Error("Could not verify account.");

    const { error: signInError } = await supabaseAdmin.auth.signInWithPassword({
      email: userData.user.email,
      password: data.currentPassword,
    });
    if (signInError) throw new Error("Current password is incorrect.");

    const { error } = await supabaseAdmin.auth.admin.updateUserById(context.userId, {
      password: data.newPassword,
    });
    if (error) throw new Error(error.message);
    return { success: true };
  });

const deleteUserSchema = z.object({
  user_id: z.string().uuid(),
});

export const deleteUserAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => deleteUserSchema.parse(data))
  .handler(async ({ data, context }) => {
    const isOwner = await callerIsAdmin(context.supabase, context.userId);
    if (!isOwner) throw new Error("Only admins can delete accounts.");

    if (data.user_id === context.userId) throw new Error("You cannot delete your own account from here.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Ensure at least one owner remains after deletion.
    const { data: owners, error: ownersError } = await supabaseAdmin
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");
    handleError(ownersError);
    const ownerRows = owners ?? [];
    if (ownerRows.length < 1) throw new Error("No owners found.");
    const firstOwner = ownerRows[0]!;
    if (ownerRows.length === 1 && firstOwner.user_id === data.user_id) {
      throw new Error("Cannot delete the only owner account. Transfer ownership first.");
    }

    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.user_id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

const transferOwnershipSchema = z.object({
  new_owner_user_id: z.string().uuid(),
});

export const transferOwnership = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => transferOwnershipSchema.parse(data))
  .handler(async ({ data, context }) => {
    const isOwner = await callerIsAdmin(context.supabase, context.userId);
    if (!isOwner) throw new Error("Only admins can transfer ownership.");

    if (data.new_owner_user_id === context.userId) throw new Error("You are already the owner.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: currentOwnerRoles, error: findError } = await supabaseAdmin
      .from("user_roles")
      .select("id")
      .eq("user_id", context.userId)
      .eq("role", "admin");
    handleError(findError);
    if (!currentOwnerRoles || currentOwnerRoles.length === 0) throw new Error("Current owner role not found.");
    const ownerRoleId = currentOwnerRoles[0]!.id;

    const { error: insertError } = await supabaseAdmin.from("user_roles").insert({
      user_id: data.new_owner_user_id,
      role: "admin",
    });
    handleError(insertError);

    const { error: deleteError } = await supabaseAdmin.from("user_roles").delete().eq("id", ownerRoleId);
    handleError(deleteError);

    return { success: true };
  });
