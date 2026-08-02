import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { blogPostsQuery } from "@/lib/data";
import { Calendar, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/blog/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replace(/-/g, " ")} | Blog | Jafka Brothers` },
      { name: "description", content: "Read the latest update from Jafka Brothers." },
      { property: "og:title", content: `${params.slug.replace(/-/g, " ")} | Blog | Jafka Brothers` },
      { property: "og:description", content: "Read the latest update from Jafka Brothers." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(blogPostsQuery);
  },
  component: BlogPostPage,
});

function BlogPostPage() {
  const { slug } = Route.useParams();
  const { data: posts } = useSuspenseQuery(blogPostsQuery);
  const post = posts.find((p) => p.slug === slug && p.is_published);

  if (!post) throw notFound();

  return (
    <SiteShell>
      <PageHero
        eyebrow="News & Insights"
        title={post.title}
        description={post.excerpt ?? ""}
        image={post.cover_image ?? "/images/factory.jpg"}
      />

      <article className="container-page py-12 md:py-16">
        <div className="mx-auto max-w-3xl">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to all articles
          </Link>

          <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" aria-hidden />
            {new Date(post.published_at).toLocaleDateString()}
            {post.author ? <span>• {post.author}</span> : null}
          </div>

          {post.cover_image ? (
            <img
              src={post.cover_image}
              alt={post.title}
              loading="lazy"
              className="mt-8 aspect-video w-full rounded-sm object-cover"
            />
          ) : null}

          <div className="prose prose-sm mt-8 max-w-none">
            {post.content ? (
              <div className="whitespace-pre-wrap text-muted-foreground">{post.content}</div>
            ) : (
              <p className="text-muted-foreground">Full article content coming soon.</p>
            )}
          </div>
        </div>
      </article>
    </SiteShell>
  );
}
