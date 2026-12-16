import { useEffect, useState } from "react";
import { format } from "date-fns";

export function useStudyToday() {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    function refresh() {
      const next = new Date();
      setToday((previous) => format(previous, "yyyy-MM-dd") === format(next, "yyyy-MM-dd") ? previous : next);
    }
    refresh();
    const timer = window.setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, []);
  return today;
}