<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application structure
- Keep the shared workspace shell in the root layout and reusable presentation elements in `src/components/studysprint`; each navigation destination has its own content route so navigation and page metadata stay consistent.
- Keep session persistence in a reusable localStorage adapter and hook; restore only after hydration and write synchronously before confirming saves to avoid overwriting stored sessions on first render.
- Validate stored sessions independently from form inputs, preserve stable IDs, and deduplicate by ID; derive dashboard totals from restored entries and keep the form open on storage failure to avoid silent data loss.
- Reuse the session form for edits, mutate authoritative stored records by ID, and require confirmation for deletion; avoid merging stale in-memory sessions back into storage because it can resurrect deleted records.
- Derive the weekly chart from the same session state using a Monday-start local calendar week so date and duration edits update the correct day.
- Keep history filters as a non-mutating derived view of the shared session hook; date ranges include today and the preceding 6 or 29 local calendar days, excluding future dates, so edits and deletions still target authoritative records by ID.
- Keep daily goals in their own validated localStorage adapter and hydration-safe hook, writing before confirming saves; storage failures must preserve the previous goal.
- Share daily progress and weekly analytics calculations between the dashboard and goals page; cap only the progress bar at 100%, retain actual completion percentages, and divide weekly totals by seven for the calendar-week daily average.
- Refresh the local study date at midnight or when returning to the tab so daily progress and the Monday-start chart remain current without a reload.
