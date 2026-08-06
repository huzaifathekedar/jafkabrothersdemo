import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useSiteSettings } from "@/components/site/useSiteSettings";
import { LiveChat } from "@/components/site/LiveChat";

function WhatsAppButton() {
  const s = useSiteSettings();
  return (
    <a
      href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent("Hello JAFKA Brothers, I would like a quotation for gloves.")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lift transition-transform hover:scale-105"
    >
      <MessageCircle className="h-6 w-6" aria-hidden />
    </a>
  );
}

function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.localStorage.getItem("jafka-cookies")) setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 surface-panel p-4 sm:inset-x-auto sm:left-5 sm:max-w-md">
      <p className="text-sm text-muted-foreground">
        We use cookies to analyse traffic and improve your browsing experience. See our{" "}
        <Link to="/privacy" className="text-primary underline">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-3 flex gap-2">
        <Button
          size="sm"
          onClick={() => {
            window.localStorage.setItem("jafka-cookies", "accepted");
            setVisible(false);
          }}
        >
          Accept
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            window.localStorage.setItem("jafka-cookies", "declined");
            setVisible(false);
          }}
        >
          Decline
        </Button>
      </div>
    </div>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppButton />
      <LiveChat />
      <CookieConsent />
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  image = "/images/factory.jpg",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  image?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
      <img
        src={image}
        alt=""
        aria-hidden
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="container-page relative py-16 md:py-20">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold md:text-5xl">{title}</h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed opacity-85 md:text-base">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  );
}
