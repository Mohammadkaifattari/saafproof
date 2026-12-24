import type { Status } from "@/lib/kinds";
import { STATUS_WORDS } from "@/lib/words";

export function Mark({ status }: { status: Status }) {
  return <span className={`mark mark-${status}`}>{STATUS_WORDS[status]}</span>;
}
