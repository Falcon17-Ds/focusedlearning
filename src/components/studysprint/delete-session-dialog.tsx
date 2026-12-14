import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { StudySession } from "@/lib/study-session";

export function DeleteSessionDialog({ session, onDelete }: { session: StudySession; onDelete: (id: string) => boolean }) {
  const [open, setOpen] = useState(false);
  return <AlertDialog open={open} onOpenChange={setOpen}><AlertDialogTrigger asChild><Button variant="ghost" size="icon" aria-label={`Delete ${session.subject} session`} title="Delete session"><Trash2 className="text-destructive" /></Button></AlertDialogTrigger><AlertDialogContent className="max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] overflow-y-auto rounded-lg bg-card"><AlertDialogHeader className="text-left"><span className="icon-tile mb-3"><Trash2 size={20} className="text-destructive" /></span><AlertDialogTitle>Delete study session?</AlertDialogTitle><AlertDialogDescription className="break-words">Your {session.subject} session on {session.date} will be permanently deleted. This can’t be undone. Your other sessions will stay untouched.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter className="gap-2"><AlertDialogCancel>Cancel</AlertDialogCancel><Button variant="destructive" onClick={() => { if (onDelete(session.id)) setOpen(false); }}><Trash2 />Delete Session</Button></AlertDialogFooter></AlertDialogContent></AlertDialog>;
}