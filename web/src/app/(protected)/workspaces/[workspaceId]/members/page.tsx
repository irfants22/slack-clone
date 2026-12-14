import WorkspaceMembersPage from "@/features/workspace/components/workspace-members-page";

interface PageProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

const Page = async ({ params }: PageProps) => {
  const { workspaceId } = await params;

  return <WorkspaceMembersPage workspaceId={workspaceId} />;
};

export default Page;
