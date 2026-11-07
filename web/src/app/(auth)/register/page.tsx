import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import RegisterForm from "@/features/auth/components/register-form";

const page = async () => {
  const session = await getSession();

  if (session) {
    redirect("/dashboard");
  }
  return (
    <main className="flex min-h-screen flex-col items-center px-6 py-12">
      <Link href="/" className="text-3xl font-bold">
        slack clone
      </Link>

      <div className="mt-14 w-full max-w-md">
        <h1 className="text-center text-4xl font-bold">Create your account</h1>

        <p className="mt-3 text-center text-gray-500">Get started with Slack Clone.</p>

        <div className="mt-10">
          <RegisterForm />
        </div>

        <p className="mt-8 text-center text-sm">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-blue-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
};

export default page;
