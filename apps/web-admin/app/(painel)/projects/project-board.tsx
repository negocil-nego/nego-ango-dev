import { statuses } from "../_ui/project-status";
import { BoardColumn } from "./board-column";

/** Uma coluna por estado. Nos ecrãs pequenos, o quadro desliza para o lado. */
export function ProjectBoard({ search }: { search: string }) {
  return (
    <div className="relative -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
      {statuses.map((status) => (
        <BoardColumn key={`${status.value}:${search}`} search={search} {...status} />
      ))}
    </div>
  );
}
