import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
};

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  images: string[];
  video_url: string | null;
  material: string | null;
  sizes: string[];
  colors: string[];
  thickness: string | null;
  weight: string | null;
  certifications: string[];
  packaging: string | null;
  moq: string | null;
  lead_time: string | null;
  manufacturing_capacity: string | null;
  export_countries: string[];
  oem_available: boolean;
  is_featured: boolean;
  is_new: boolean;
  out_of_stock: boolean;
  is_published: boolean;
  sort_order: number;
};

export type Certification = {
  id: string;
  name: string;
  issuer: string | null;
  description: string | null;
  logo_url: string | null;
  pdf_url: string | null;
  sort_order: number;
};

export type Inquiry = {
  id: string;
  type: string;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  country: string | null;
  quantity: string | null;
  message: string | null;
  product_id: string | null;
  product_name: string | null;
  status: string;
  notes: string | null;
  created_at: string;
};

export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image: string | null;
  author: string | null;
  is_published: boolean;
  published_at: string;
};

export type Faq = { id: string; question: string; answer: string; sort_order: number };
export type Testimonial = {
  id: string;
  client_name: string;
  company: string | null;
  country: string | null;
  quote: string;
  sort_order: number;
};
export type GalleryItem = {
  id: string;
  title: string | null;
  category: string;
  image_url: string;
  sort_order: number;
};
export type Industry = {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  sort_order: number;
};

async function rows<T>(promise: PromiseLike<{ data: unknown; error: { message: string } | null }>) {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return (data ?? []) as T;
}

export const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: () =>
    rows<Category[]>(
      supabase.from("categories").select("*").order("sort_order", { ascending: true }),
    ),
});

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: () =>
    rows<Product[]>(supabase.from("products").select("*").order("sort_order", { ascending: true })),
});

export const certificationsQuery = queryOptions({
  queryKey: ["certifications"],
  queryFn: () =>
    rows<Certification[]>(
      supabase.from("certifications").select("*").order("sort_order", { ascending: true }),
    ),
});

export const faqsQuery = queryOptions({
  queryKey: ["faqs"],
  queryFn: () =>
    rows<Faq[]>(supabase.from("faqs").select("*").order("sort_order", { ascending: true })),
});

export const testimonialsQuery = queryOptions({
  queryKey: ["testimonials"],
  queryFn: () =>
    rows<Testimonial[]>(
      supabase.from("testimonials").select("*").order("sort_order", { ascending: true }),
    ),
});

export const industriesQuery = queryOptions({
  queryKey: ["industries"],
  queryFn: () =>
    rows<Industry[]>(
      supabase.from("industries").select("*").order("sort_order", { ascending: true }),
    ),
});

export const galleryQuery = queryOptions({
  queryKey: ["gallery"],
  queryFn: () =>
    rows<GalleryItem[]>(
      supabase.from("gallery_items").select("*").order("sort_order", { ascending: true }),
    ),
});

export const blogPostsQuery = queryOptions({
  queryKey: ["blog_posts"],
  queryFn: () =>
    rows<BlogPost[]>(
      supabase.from("blog_posts").select("*").order("published_at", { ascending: false }),
    ),
});

export const inquiriesQuery = queryOptions({
  queryKey: ["inquiries"],
  queryFn: () =>
    rows<Inquiry[]>(
      supabase.from("inquiries").select("*").order("created_at", { ascending: false }),
    ),
});

export type SiteSettings = Record<string, string>;

export const settingsQuery = queryOptions({
  queryKey: ["site_settings"],
  queryFn: async (): Promise<SiteSettings> => {
    const { data, error } = await supabase.from("site_settings").select("key,value");
    if (error) throw new Error(error.message);
    const map: SiteSettings = {};
    for (const row of (data ?? []) as { key: string; value: string | null }[]) {
      map[row.key] = row.value ?? "";
    }
    return map;
  },
});

export const DEFAULT_SETTINGS: SiteSettings = {
  company_name: "JAFKA Brothers",
  legal_name: "Gulfam Furqan Goods Wholesale LLC",
  tagline:
    "Trusted supplier and manufacturer of industrial safety gloves for UAE and international markets.",
  export_countries: "UAE, Pakistan, Middle East & International",
  catalog_pdf_url: "",
  sales_manager: "Gulfam Ali",
  sales_email: "Gulfamali025@gmail.com",
  general_email: "jafka.brothers.16@gmail.com",
  support_email: "support@jafkabrothers.com",
  phone: "+971 55 756 5917",
  mobile: "+971 58 620 2512",
  whatsapp: "971557565917",
  address: "Dubai, United Arab Emirates",
  office_location: "Dubai, United Arab Emirates",
  factory_location: "Pakistan",
  working_hours: "Monday - Saturday, 9:00 AM - 6:00 PM GST (UTC+4)",
  map_embed_url: "https://www.google.com/maps?q=Dubai%2C%20United%20Arab%20Emirates&output=embed",
  years_in_business: "10",
  annual_capacity: "5,000,000 pairs",
};

export const FALLBACK_IMAGE = "/images/qc.jpg";

export function productImage(product: Pick<Product, "images">) {
  return product.images?.[0] || FALLBACK_IMAGE;
}
