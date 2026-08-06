import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { ownerExists, signUpOwner } from "@/lib/auth.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteShell } from "@/components/site/SiteShell";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Staff Sign In | JAFKA Brothers" },
      { name: "description", content: "Secure staff sign in for the JAFKA Brothers admin dashboard." },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { next?: string | undefined } => ({
    next:
      typeof s['next'] === "string" && s['next'].startsWith("/") && !s['next'].startsWith("//")
        ? s['next']
        : undefined,
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { next } = Route.useSearch();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const checkOwner = useServerFn(ownerExists);
  const createOwner = useServerFn(signUpOwner);

  const { data: hasOwner, isLoading: checkingOwner } = useQuery({
    queryKey: ["owner-exists"],
    queryFn: checkOwner,
  });

  const [mode, setMode] = useState<"signin" | "setup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const goAfterAuth = () => {
    if (next) {
      window.location.href = next;
      return;
    }
    navigate({ to: "/admin" });
  };

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      if (next) {
        window.location.href = next;
        return;
      }
      navigate({ to: "/admin" });
    }
  }, [authLoading, isAuthenticated, navigate, next]);


  useEffect(() => {
    if (hasOwner === false) setMode("setup");
  }, [hasOwner]);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    goAfterAuth();
  }

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createOwner({ data: { email, password, fullName } });
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast.success("Owner account created. Welcome to the admin dashboard.");
      goAfterAuth();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || checkingOwner) {
    return (
      <SiteShell>
        <div className="container-page flex min-h-[50vh] items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <div className="container-page flex min-h-[60vh] items-center justify-center py-16">
        <div className="w-full max-w-md surface-panel p-8">
          <h1 className="font-display text-2xl font-bold">
            {mode === "setup" ? "Create owner account" : "Staff sign in"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "setup"
              ? "No owner account exists yet. Create the first administrator to manage the site."
              : "Sign in to manage products, inquiries and content."}
          </p>

          <form onSubmit={mode === "setup" ? handleSetup : handleSignIn} className="mt-6 space-y-4">
            {mode === "setup" ? (
              <div>
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="mt-1.5"
                />
              </div>
            ) : null}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="mt-1.5"
              />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Please wait…" : mode === "setup" ? "Create owner & sign in" : "Sign in"}
            </Button>
          </form>

          {mode === "signin" ? (
            <div className="mt-4 text-center text-sm">
              <Link to="/reset-password" className="text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </SiteShell>
  );
}
