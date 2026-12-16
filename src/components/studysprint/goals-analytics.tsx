import { PageHeading } from "@/components/studysprint/dashboard";
import { DailyGoal } from "@/components/studysprint/daily-goal";
import { WeeklyActivity } from "@/components/studysprint/weekly-activity";
import { useDailyGoal } from "@/hooks/use-daily-goal";
import { useStudySessions } from "@/hooks/use-study-sessions";
import { useStudyToday } from "@/hooks/use-study-today";
import { getStudyAnalytics } from "@/lib/study-goal";

export function GoalsAnalytics() {
  const { sessions } = useStudySessions();
  const { goal, saveGoal } = useDailyGoal();
  const today = useStudyToday();
  const analytics = getStudyAnalytics(sessions, goal, today);
  return <><PageHeading title="Small steps. Meaningful goals." subtitle="Give your study journey a little direction." eyebrow="GOALS & ANALYTICS" /><div className="grid items-start gap-5 lg:grid-cols-2"><DailyGoal goal={goal} analytics={analytics} onSave={saveGoal} /><WeeklyActivity sessions={sessions} today={today} /></div></>;
}