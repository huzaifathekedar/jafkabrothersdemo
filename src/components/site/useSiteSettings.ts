import { useQuery } from "@tanstack/react-query";
import { DEFAULT_SETTINGS, settingsQuery, type SiteSettings } from "@/lib/data";

export function useSiteSettings(): SiteSettings {
  const { data } = useQuery(settingsQuery);
  return { ...DEFAULT_SETTINGS, ...(data ?? {}) };
}
