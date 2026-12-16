import { createFileRoute } from "@tanstack/react-router";
import { GoalsAnalytics } from "@/components/studysprint/goals-analytics";

export const Route = createFileRoute("/goals")({
  head: () => ({ meta: [
    { title: "Goals & Analytics | StudySprint" },
    { name: "description", content: "Set your daily study goal, track today’s progress, and explore your weekly study totals with StudySprint." },
    { property: "og:title", content: "Goals & Analytics | StudySprint" },
    { property: "og:description", content: "Your daily goal progress and weekly study activity, calculated from your saved sessions." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: GoalsAnalytics,
});