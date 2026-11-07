import LogoutButton from "@/features/auth/components/logout-button";
import { getSession } from "@/lib/auth/session";

const DashboardPage = async () => {
  const session = await getSession();

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-3xl font-bold">Welcome to Slack Clone</h1>

      <p className="mt-4">Hello, {session?.name}!</p>

      <p className="mt-2 text-sm text-gray-500">{session?.email}</p>

      <div className="mt-8">
        <LogoutButton />
      </div>
    </main>
  );
};

export default DashboardPage;
