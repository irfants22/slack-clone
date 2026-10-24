import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { cookies } from "next/headers";

const ProtectedLayout = async ({ children }: { children: React.ReactNode }) => {
  const session = await getSession();

  if (!session) {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refreshToken")?.value;

    if (refreshToken) {
      redirect("/auth/restore?next=/dashboard");
    }

    redirect("/login");
  }

  return <>{children}</>;
};

export default ProtectedLayout;
