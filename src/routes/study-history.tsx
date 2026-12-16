import { createFileRoute } from "@tanstack/react-router";
import { StudyHistory } from "@/components/studysprint/study-history";

export const Route = createFileRoute("/study-history")({
  head: () => ({ meta: [
    { title: "Study History | StudySprint" },
    { name: "description", content: "Search your saved StudySprint sessions by subject or topic, filter by date, and manage your study history." },
    { property: "og:title", content: "Study History | StudySprint" },
    { property: "og:description", content: "Find your focused moments with subject, topic, and date filters in StudySprint." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: StudyHistory,
});