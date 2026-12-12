import { createFileRoute } from "@tanstack/react-router";
import { Settings2 } from "lucide-react";
import { EmptyState, PageHeading, SectionHeading } from "@/components/studysprint/dashboard";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Settings | StudySprint" },
    { name: "description", content: "A space for your personal StudySprint workspace preferences." },
    { property: "og:title", content: "Settings | StudySprint" },
    { property: "og:description", content: "Your study space, made personal." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Settings,
});
function Settings() {
  return <><PageHeading title="Your space. Your rhythm." subtitle="A workspace that grows with the way you study." eyebrow="SETTINGS" /><section className="panel p-6"><SectionHeading title="Workspace Preferences" icon={Settings2} /><EmptyState icon={Settings2} title="A little personalisation, coming soon." description="Your workspace preferences will find a home here as StudySprint grows." /></section></>;
}