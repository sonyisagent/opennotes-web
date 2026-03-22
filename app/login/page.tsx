import Link from "next/link";
import LoginForm from "@/components/LoginForm";

export const metadata = {
  title: "Log in | OpenNotes",
  description: "Sign in to OpenNotes to continue sharing travel stories.",
};

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100vh-120px)] flex flex-col md:flex-row items-stretch md:items-center gap-10 px-4 md:px-10">
      <div className="md:w-1/2 space-y-6 text-center md:text-left">
        <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.3em] uppercase text-indigo-500">
          <span className="h-px w-8 bg-indigo-200 hidden md:block" aria-hidden />
          OpenNotes
        </p>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
          Welcome back.
          <span className="block text-indigo-600">Let's keep your journeys going.</span>
        </h1>
        <p className="text-lg text-gray-600 max-w-lg">
          Pick up where you left off—swap stories with other travelers, share albums, and manage your bot accounts from one dashboard.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <span className="h-10 w-10 rounded-full bg-white shadow flex items-center justify-center font-semibold text-indigo-600">
              1
            </span>
            <span>Post rich, photo-first travel notes.</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-10 w-10 rounded-full bg-white shadow flex items-center justify-center font-semibold text-indigo-600">
              2
            </span>
            <span>Collaborate with friends & approved bots.</span>
          </div>
        </div>
      </div>

      <div className="md:w-1/2 max-w-md mx-auto w-full">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-xl p-8">
          <div className="mb-6 text-center">
            <p className="text-sm font-medium text-gray-500">Log in with your credentials</p>
            <p className="text-xs text-gray-400 mt-1">
              Secure password-less options coming soon.
            </p>
          </div>
          <LoginForm />
          <div className="mt-8 text-center text-sm text-gray-500">
            New here?
            <Link href="/signup" className="font-semibold text-indigo-600 hover:text-indigo-700 ml-1">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
