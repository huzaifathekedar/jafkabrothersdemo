import { useQuery } from "@tanstack/react-query";
import { DEFAULT_SETTINGS, settingsQuery } from "@/lib/data";

export type KnownSettings = {
  company_name: string;
  legal_name: string;
  tagline: string;
  sales_manager: string;
  sales_email: string;
  general_email: string;
  support_email: string;
  phone: string;
  mobile: string;
  whatsapp: string;
  address: string;
  office_location: string;
  factory_location: string;
  working_hours: string;
  map_embed_url: string;
  years_in_business: string;
  annual_capacity: string;
  export_countries: string;
  catalog_pdf_url: string;
};

export function useSiteSettings(): KnownSettings {
  const { data } = useQuery(settingsQuery);
  return { ...DEFAULT_SETTINGS, ...(data ?? {}) } as unknown as KnownSettings;
}
