import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { blogPostsQuery } from "@/lib/data";
import { Calendar } from "lucide-react";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "News & Insights | JAFKA Brothers" },
      { name: "description", content: "Industry updates, product insights, and company news from JAFKA Brothers." },
      { property: "og:title", content: "News & Insights | JAFKA Brothers" },
      { property: "og:description", content: "Industry updates, product insights, and company news from JAFKA Brothers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(blogPostsQuery);
  },
  component: BlogIndexPage,
});

function BlogIndexPage() {
  const { data: posts } = useSuspenseQuery(blogPostsQuery);
  const published = posts.filter((p) => p.is_published);

  return (
    <SiteShell>
      <PageHero
        eyebrow="News & Insights"
        title="Industry updates from JAFKA Brothers"
        description="Product knowledge, export tips, quality standards, and company announcements."
      />

      <section className="container-page py-12 md:py-16">
        {published.length === 0 ? (
          <p className="text-center text-muted-foreground">No articles published yet. Check back soon.</p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {published.map((post) => (
              <article key={post.id} className="surface-panel flex flex-col overflow-hidden">
                {post.cover_image ? (
                  <img
                    src={post.cover_image}
                    alt={post.title}
                    loading="lazy"
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="h-48 w-full bg-muted" />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" aria-hidden />
                    {new Date(post.published_at).toLocaleDateString()}
                  </div>
                  <h2 className="mt-2 text-lg font-bold leading-snug">
                    <Link to="/blog/$slug" params={{ slug: post.slug }} className="hover:text-primary">
                      {post.title}
                    </Link>
                  </h2>
                  {post.excerpt ? (
                    <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted-foreground">{post.excerpt}</p>
                  ) : null}
                  <Link to="/blog/$slug" params={{ slug: post.slug }} className="mt-4 text-sm font-semibold text-primary hover:underline">
                    Read more
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </SiteShell>
  );
}
