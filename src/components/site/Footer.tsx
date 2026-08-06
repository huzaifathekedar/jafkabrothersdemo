import { Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { useSiteSettings } from "@/components/site/useSiteSettings";
import { useAuth } from "@/lib/auth";

export function Footer() {
  const s = useSiteSettings();
  const { isAuthenticated, signOut } = useAuth();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div>
          <div className="font-display text-xl font-bold">{s.company_name}</div>
          <p className="mt-3 text-sm leading-relaxed opacity-80">
            Trusted supplier and manufacturer of industrial safety gloves serving the UAE and
            international markets. Office in Dubai, UAE — manufacturing in Pakistan.
          </p>
          <p className="mt-3 text-xs opacity-60">
            Registered legal entity: {s.legal_name}, Dubai, UAE.
          </p>
        </div>

        <div>
          <div className="font-display text-sm font-semibold uppercase tracking-[0.16em]">
            Company
          </div>
          <ul className="mt-4 space-y-2 text-sm opacity-85">
            <li>
              <Link to="/about" className="hover:opacity-100 hover:underline">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/manufacturing" className="hover:underline">
                Manufacturing
              </Link>
            </li>
            <li>
              <Link to="/certifications" className="hover:underline">
                Certifications
              </Link>
            </li>
            <li>
              <Link to="/industries" className="hover:underline">
                Industries Served
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="hover:underline">
                Gallery
              </Link>
            </li>
            <li>
              <Link to="/blog" className="hover:underline">
                News &amp; Insights
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <div className="font-display text-sm font-semibold uppercase tracking-[0.16em]">
            Support
          </div>
          <ul className="mt-4 space-y-2 text-sm opacity-85">
            <li>
              <Link to="/products" className="hover:underline">
                Product Catalogue
              </Link>
            </li>
            <li>
              <a href="/catalogue.pdf" className="hover:underline" target="_blank" rel="noopener">
                Download PDF Catalogue
              </a>
            </li>
            <li>
              <Link to="/trade-information" className="hover:underline">
                Trade &amp; Shipping Info
              </Link>
            </li>
            <li>
              <Link to="/distributor" className="hover:underline">
                Become a Distributor
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:underline">
                FAQ
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:underline">
                Request a Quote
              </Link>
            </li>
          </ul>

          <div className="mt-6 font-display text-sm font-semibold uppercase tracking-[0.16em]">
            Legal
          </div>
          <ul className="mt-4 space-y-2 text-sm opacity-85">
            <li>
              <Link to="/privacy" className="hover:underline">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:underline">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link to="/shipping" className="hover:underline">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link to="/returns" className="hover:underline">
                Return &amp; Refund Policy
              </Link>
            </li>
            <li>
              <Link to="/cookies" className="hover:underline">
                Cookie Policy
              </Link>
            </li>
          </ul>
        </div>


        <div>
          <div className="font-display text-sm font-semibold uppercase tracking-[0.16em]">
            Contact
          </div>
          <ul className="mt-4 space-y-3 text-sm opacity-85">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>
                Office: {s.office_location}
                <br />
                Factory: {s.factory_location}
              </span>
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>
                <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="hover:underline">
                  {s.phone}
                </a>
                <br />
                <a href={`tel:${s.mobile.replace(/\s/g, "")}`} className="hover:underline">
                  {s.mobile}
                </a>
              </span>
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>
                <a href={`mailto:${s.sales_email}`} className="hover:underline">
                  {s.sales_email}
                </a>
                <br />
                <a href={`mailto:${s.general_email}`} className="hover:underline">
                  {s.general_email}
                </a>
              </span>
            </li>
            <li className="flex gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>{s.working_hours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/20">
        <div className="container-page flex flex-col gap-2 py-5 text-xs opacity-70 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {s.company_name} — {s.legal_name}. All rights reserved.
          </span>
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <Link to="/admin" className="hover:underline">
                Dashboard
              </Link>
              <button onClick={signOut} className="hover:underline">
                Sign out
              </button>
            </div>
          ) : (
            <Link to="/auth" className="hover:underline">
              Staff Login
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
