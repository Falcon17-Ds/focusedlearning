import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/studysprint/dashboard";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Dashboard | StudySprint" },
    { name: "description", content: "Make every study session count. Your StudySprint dashboard for daily goals, weekly study activity, and personal insights." },
    { property: "og:title", content: "Dashboard | StudySprint" },
    { property: "og:description", content: "Plan Smart. Study Better. Your study progress starts here." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Dashboard,
});
