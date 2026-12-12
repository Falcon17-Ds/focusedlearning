import { createFileRoute } from "@tanstack/react-router";
import { ChartNoAxesCombined, Target } from "lucide-react";
import { EmptyState, PageHeading, SectionHeading } from "@/components/studysprint/dashboard";

export const Route = createFileRoute("/goals")({
  head: () => ({ meta: [
    { title: "Goals & Analytics | StudySprint" },
    { name: "description", content: "Find your study rhythm and give your progress a direction with StudySprint." },
    { property: "og:title", content: "Goals & Analytics | StudySprint" },
    { property: "og:description", content: "Small steps toward meaningful study goals." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Goals,
});
function Goals() {
  return <><PageHeading title="Small steps. Meaningful goals." subtitle="Give your study journey a little direction." eyebrow="GOALS & ANALYTICS" /><div className="grid gap-5 lg:grid-cols-2"><section className="panel p-6"><SectionHeading title="Your Goals" icon={Target} /><EmptyState icon={Target} title="Room for your ambitions." description="Your study goals will live here. A clear intention is the beginning of great progress." /></section><section className="panel p-6"><SectionHeading title="Study Analytics" icon={ChartNoAxesCombined} /><EmptyState icon={ChartNoAxesCombined} title="Your patterns are yet to unfold." description="As your study history grows, your personal trends will take shape here." /></section></div></>;
}