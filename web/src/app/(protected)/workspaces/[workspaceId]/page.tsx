import WorkspaceDetailPage from "@/features/workspace/components/workspace-detail-page";

interface PageProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

const Page = async ({ params }: PageProps) => {
  const { workspaceId } = await params;

  return <WorkspaceDetailPage workspaceId={workspaceId} />;
};

export default Page;
