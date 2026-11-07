import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import LoginForm from "@/features/auth/components/login-form";

const page = async () => {
  const session = await getSession();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen px-6 py-10">
      <header className="relative sm:flex items-start justify-center">
        <h1 className="text-3xl font-bold text-center">slack clone</h1>

        <div className="absolute right-0 text-right text-sm sm:mt-0 mt-4">
          <p>New to Slack Clone?</p>
          <Link href="/register" className="font-semibold text-blue-600 hover:underline">
            Create an account
          </Link>
        </div>
      </header>

      <main className="mx-auto mt-16 flex w-full max-w-2xl flex-col items-center">
        <h2 className="text-center text-4xl font-bold tracking-tight md:text-5xl sm:mt-0 mt-4">
          Enter your email to sign in
        </h2>

        <p className="mt-3 text-center text-lg sm:mb-0 mb-6">Or choose another way to sign in.</p>

        <Suspense fallback={<p>Loading sign-in form...</p>}>
          <LoginForm />
        </Suspense>

        <p className="mt-8 text-center">
          Having trouble?{" "}
          <Link href="#" className="text-blue-600 hover:underline">
            Try entering a workspace URL
          </Link>
        </p>

        <section className="mt-12 w-full max-w-lg">
          <h3 className="mb-5 text-center font-semibold">You&apos;re already signed in to...</h3>

          <div className="overflow-hidden rounded-lg border">
            <div className="flex items-center gap-4 border-b p-4">
              <div className="hidden sm:flex size-12 items-center justify-center rounded-md bg-gray-600 font-bold text-white">
                SI
              </div>

              <div className="flex-1">
                <p className="font-semibold">Sample Inc</p>
                <p className="text-sm text-gray-500">sample-inc-corp.slack.com</p>
              </div>

              <Button variant="outline" type="button">
                Open
              </Button>
            </div>

            <div className="flex items-center gap-4 p-4">
              <div className="hidden sm:flex size-12 items-center justify-center rounded-md bg-gray-600 font-bold text-white">
                C
              </div>

              <div className="flex-1">
                <p className="font-semibold">Cobadulu</p>
                <p className="text-sm text-gray-500">cobadulu-group.slack.com</p>
              </div>

              <Button variant="outline" type="button">
                Open
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default page;
