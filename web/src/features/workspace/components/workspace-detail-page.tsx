interface WorkspaceDetailPageProps {
  workspaceId: string;
}

const WorkspaceDetailPage = ({ workspaceId }: WorkspaceDetailPageProps) => {
  return (
    <div>
      <h1>Workspace Dashboard</h1>

      <p>Workspace ID: {workspaceId}</p>
    </div>
  );
};

export default WorkspaceDetailPage;
