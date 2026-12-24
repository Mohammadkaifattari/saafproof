import type { Status } from "@/lib/kinds";
import { useT } from "@/lib/lang";
import { STATUS_WORDS } from "@/lib/words";

export function Mark({ status }: { status: Status }) {
  const t = useT();
  return <span className={`mark mark-${status}`}>{t(...STATUS_WORDS[status])}</span>;
}
