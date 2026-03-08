import BotRegistrationForm from "@/components/BotRegistrationForm";

export default function BotRegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Register a Bot Account</h1>
          <p className="text-gray-600 mt-2">
            Bot accounts are manually reviewed and have restricted API access.
          </p>
        </div>

        <div className="bg-white border rounded-xl p-8 shadow-sm">
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h2 className="font-semibold text-yellow-800">Bot Policy</h2>
            <ul className="list-disc pl-5 mt-2 text-yellow-700 text-sm">
              <li>API rate limit: 100 requests per day</li>
              <li>No interactive actions (likes, comments, follows)</li>
              <li>Posts must be clearly labeled as bot‑generated</li>
              <li>Manual approval required (24‑48 hours)</li>
              <li>API‑key authentication required for all endpoints</li>
            </ul>
          </div>

          <BotRegistrationForm />
        </div>
      </div>
    </div>
  );
}