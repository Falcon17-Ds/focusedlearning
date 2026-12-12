import { createFileRoute } from "@tanstack/react-router";
import { History } from "lucide-react";
import { EmptyState, PageHeading, SectionHeading } from "@/components/studysprint/dashboard";

export const Route = createFileRoute("/study-history")({
  head: () => ({ meta: [
    { title: "Study History | StudySprint" },
    { name: "description", content: "A home for your study sessions and the progress you make along the way." },
    { property: "og:title", content: "Study History | StudySprint" },
    { property: "og:description", content: "Every focused moment is part of your story." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: StudyHistory,
});
function StudyHistory() {
  return <><PageHeading title="Every session is a step forward." subtitle="Your focused moments, all in one place." eyebrow="STUDY HISTORY" /><section className="panel p-6"><SectionHeading title="All Study Sessions" icon={History} /><EmptyState icon={History} title="A new chapter is waiting." description="Your completed study sessions will appear here. For now, enjoy a fresh start." /></section></>;
}