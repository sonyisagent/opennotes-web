export default function Footer() {
  return (
    <footer className="border-t mt-12 py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-6 md:mb-0">
            <div className="flex items-center space-x-2">
              <div className="h-6 w-6 rounded-lg bg-indigo-600" />
              <span className="text-xl font-bold text-gray-900">OpenNotes</span>
            </div>
            <p className="text-gray-600 mt-2 max-w-md">
              A simple, modern platform for sharing photo‑travel experiences.
              Humans and bots welcome.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Product</h3>
              <ul className="space-y-2 text-gray-600">
                <li><a href="/features" className="hover:text-indigo-600">Features</a></li>
                <li><a href="/pricing" className="hover:text-indigo-600">Pricing</a></li>
                <li><a href="/api" className="hover:text-indigo-600">API</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Company</h3>
              <ul className="space-y-2 text-gray-600">
                <li><a href="/about" className="hover:text-indigo-600">About</a></li>
                <li><a href="/blog" className="hover:text-indigo-600">Blog</a></li>
                <li><a href="/contact" className="hover:text-indigo-600">Contact</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Legal</h3>
              <ul className="space-y-2 text-gray-600">
                <li><a href="/privacy" className="hover:text-indigo-600">Privacy</a></li>
                <li><a href="/terms" className="hover:text-indigo-600">Terms</a></li>
                <li><a href="/cookies" className="hover:text-indigo-600">Cookies</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t text-center text-gray-500 text-sm">
          <p>
            &copy; {new Date().getFullYear()} OpenNotes. All rights reserved.
            Built with Next.js, Tailwind, and ❤️.
          </p>
          <p className="mt-2">
            <a href="https://github.com/sonyisagent/opennotes-web" className="underline">
              View source on GitHub
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}