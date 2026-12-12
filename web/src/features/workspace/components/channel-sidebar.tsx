interface ChannelSidebarProps {
  workspaceName: string;
}

const ChannelSidebar = ({ workspaceName }: ChannelSidebarProps) => {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r bg-[#F8F8F8]">
      <div className="border-b px-4 py-5">
        <h2 className="font-semibold">{workspaceName}</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Channels</h3>
      </div>
    </aside>
  );
};

export default ChannelSidebar;
