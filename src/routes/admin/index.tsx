import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  inquiriesQuery,
  productsQuery,
  categoriesQuery,
  testimonialsQuery,
  blogPostsQuery,
} from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Inbox, Package, Layers, MessageSquare, FileText } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  loader: ({ context: { queryClient } }) => {
    queryClient.ensureQueryData(inquiriesQuery);
    queryClient.ensureQueryData(productsQuery);
    queryClient.ensureQueryData(categoriesQuery);
    queryClient.ensureQueryData(testimonialsQuery);
    queryClient.ensureQueryData(blogPostsQuery);
  },
  head: () => ({
    meta: [
      { title: "Admin Dashboard | JAFKA Brothers" },
      { name: "description", content: "Manage products, inquiries and site content." },
    ],
  }),
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const { data: inquiries } = useSuspenseQuery(inquiriesQuery);
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: testimonials } = useSuspenseQuery(testimonialsQuery);
  const { data: posts } = useSuspenseQuery(blogPostsQuery);

  const newInquiries = inquiries.filter((i) => i.status === "new").length;

  const stats = [
    { label: "Total products", value: products.length, icon: Package, to: "/admin/products" },
    { label: "Categories", value: categories.length, icon: Layers, to: "/admin/categories" },
    { label: "New inquiries", value: newInquiries, icon: Inbox, to: "/admin/inquiries" },
    { label: "Testimonials", value: testimonials.length, icon: MessageSquare, to: "/admin/content" },
    { label: "Blog posts", value: posts.length, icon: FileText, to: "/admin/content" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold md:text-3xl">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of your catalog, leads and content.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
                <Button asChild variant="link" className="h-auto px-0 text-xs">
                  <Link to={stat.to}>Manage</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent inquiries</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {inquiries.slice(0, 5).map((inquiry) => (
              <div
                key={inquiry.id}
                className="flex items-center justify-between rounded-md border border-border p-3"
              >
                <div>
                  <p className="text-sm font-medium">{inquiry.name}</p>
                  <p className="text-xs text-muted-foreground">{inquiry.email}</p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    inquiry.status === "new"
                      ? "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {inquiry.status}
                </span>
              </div>
            ))}
            {inquiries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No inquiries yet.</p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <Button asChild variant="outline" className="justify-start">
              <Link to="/admin/products">Add product</Link>
            </Button>
            <Button asChild variant="outline" className="justify-start">
              <Link to="/admin/categories">Add category</Link>
            </Button>
            <Button asChild variant="outline" className="justify-start">
              <Link to="/admin/inquiries">View inquiries</Link>
            </Button>
            <Button asChild variant="outline" className="justify-start">
              <Link to="/admin/site-settings">Edit site settings</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
