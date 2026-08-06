import { Link } from "@tanstack/react-router";
import { Menu, Phone, Mail, LayoutDashboard, LogOut } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useLanguage, LANGUAGES, type LanguageCode } from "@/lib/i18n";
import { useSiteSettings } from "@/components/site/useSiteSettings";
import { useAuth } from "@/lib/auth";

const NAV = [
  { to: "/", key: "nav.home" },
  { to: "/about", key: "nav.about" },
  { to: "/products", key: "nav.products" },
  { to: "/manufacturing", key: "nav.manufacturing" },
  { to: "/certifications", key: "nav.certifications" },
  { to: "/industries", key: "nav.industries" },
  { to: "/gallery", key: "nav.gallery" },
  { to: "/blog", key: "nav.blog" },
  { to: "/faq", key: "nav.faq" },
  { to: "/contact", key: "nav.contact" },
] as const;

export function Header() {
  const { t, lang, setLang } = useLanguage();
  const settings = useSiteSettings();
  const { isAuthenticated, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="hidden bg-ink text-ink-foreground md:block">
        <div className="container-page flex h-10 items-center justify-between text-xs">
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-2">
              <Phone className="h-3.5 w-3.5" aria-hidden /> {settings.phone}
            </span>
            <span className="inline-flex items-center gap-2">
              <Mail className="h-3.5 w-3.5" aria-hidden /> {settings.sales_email}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="opacity-80">Dubai, UAE office · Manufacturing in Pakistan</span>
            <select
              aria-label="Select language"
              value={lang}
              onChange={(e) => setLang(e.target.value as LanguageCode)}
              className="rounded-sm border border-border/40 bg-transparent px-2 py-0.5 text-xs outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="text-foreground">
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="border-b border-border bg-card/95 backdrop-blur">
        <div className="container-page grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3">
          <Link to="/" className="group flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-sm bg-primary font-display text-lg font-bold text-primary-foreground transition-transform duration-200 ease-out group-hover:scale-105">
              JB
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-lg font-bold leading-tight text-foreground">
                {settings.company_name}
              </span>
              <span className="block truncate text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                Industrial Safety Glove Suppliers
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link to="/contact">{t("cta.quote")}</Link>
            </Button>
            {isAuthenticated ? (
              <>
                <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
                  <Link to="/admin">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Admin
                  </Link>
                </Button>
                <Button size="sm" variant="ghost" onClick={signOut} className="hidden sm:inline-flex">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </Button>
              </>
            ) : null}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="xl:hidden" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[85vw] max-w-sm overflow-y-auto">
                <nav className="mt-8 flex flex-col gap-1">
                  {NAV.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className="rounded-sm px-3 py-2.5 text-sm font-medium text-foreground transition-colors duration-200 ease-out hover:bg-muted hover:text-primary"
                      activeProps={{ className: "bg-muted text-primary" }}
                      activeOptions={{ exact: item.to === "/" }}
                    >
                      {t(item.key)}
                    </Link>
                  ))}
                  {isAuthenticated ? (
                    <>
                      <Link
                        to="/admin"
                        onClick={() => setOpen(false)}
                        className="rounded-sm px-3 py-2.5 text-sm font-medium text-foreground transition-colors duration-200 ease-out hover:bg-muted hover:text-primary"
                      >
                        Admin
                      </Link>
                      <button
                        onClick={() => {
                          setOpen(false);
                          signOut();
                        }}
                        className="rounded-sm px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors duration-200 ease-out hover:bg-muted hover:text-primary"
                      >
                        Sign out
                      </button>
                    </>
                  ) : null}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <nav className="hidden border-t border-border xl:block">
          <div className="container-page flex items-center gap-1">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="nav-underline border-b-2 border-transparent px-3 py-3 text-sm font-medium text-muted-foreground transition-colors duration-200 ease-out hover:text-primary"
                activeProps={{ className: "border-accent text-primary" }}
                activeOptions={{ exact: item.to === "/" }}
              >
                {t(item.key)}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
