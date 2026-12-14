import { BookUser, Hash, MessagesCircle } from "lucide-react";
import Link from "next/link";

interface WorkspaceSidebarProps {
  workspaceId: string;
  workspaceName: string;
}

const WorkspaceSidebar = ({ workspaceId, workspaceName }: WorkspaceSidebarProps) => {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r bg-[#F8F8F8]">
      <div className="border-b px-4 py-5">
        <h2 className="font-semibold">{workspaceName}</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <Link
          href={`/workspaces/${workspaceId}/members`}
          className="flex items-center gap-2 rounded-md py-2 mb-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-gray-200"
        >
          <BookUser className="h-4 w-4" />
          <span>Directory</span>
        </Link>

        <div className="flex items-center gap-2 rounded-md py-2 mb-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-gray-200">
          <Hash className="h-4 w-4" />
          <span>Channels</span>
        </div>

        <div className="flex items-center gap-2 rounded-md py-2 mb-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-gray-200">
          <MessagesCircle className="h-4 w-4" />
          <span>Direct messsages</span>
        </div>
      </div>
    </aside>
  );
};

export default WorkspaceSidebar;
