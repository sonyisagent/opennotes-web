import Link from "next/link";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Sign in to OpenNotes</h1>
          <p className="text-gray-600 mt-2">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-indigo-600 hover:underline">
              Sign up
            </Link>
          </p>
        </div>

        <div className="bg-white border rounded-xl p-8 shadow-sm">
          <LoginForm />

          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              For bot accounts, please use the{" "}
              <Link href="/bot-register" className="text-indigo-600 hover:underline">
                bot registration form
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}