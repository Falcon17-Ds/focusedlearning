import { format, parseISO } from "date-fns";
import { BookOpen, Clock3 } from "lucide-react";
import { formatStudyDuration, type StudySession } from "@/lib/study-session";

export function RecentSessions({ sessions }: { sessions: StudySession[] }) {
  return <ul className="mt-4 divide-y divide-border">{sessions.map((session) => <li key={session.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 py-4"><div className="flex min-w-0 gap-3"><span className="icon-tile shrink-0"><BookOpen size={17} /></span><div className="min-w-0"><h3 className="break-words text-xs font-semibold">{session.subject}</h3><p className="mt-1 break-words text-xs text-muted-foreground">{session.topic}</p><time dateTime={session.date} className="mt-2 block text-[10px] text-muted-foreground">{format(parseISO(session.date), "MMM d, yyyy")}</time>{session.notes && <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-muted-foreground">{session.notes}</p>}</div></div><span className="flex shrink-0 items-center gap-1.5 rounded-md bg-cyan-soft px-2 py-1.5 text-[10px] text-cyan"><Clock3 size={12} />{formatStudyDuration(session.duration)}</span></li>)}</ul>;
}