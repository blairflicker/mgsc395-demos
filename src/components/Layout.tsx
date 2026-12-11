import { Link, useLocation } from 'react-router-dom'

export default function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="group flex items-baseline gap-2">
            <span className="text-lg font-bold tracking-tight text-garnet-950">
              MGSC 395
            </span>
            <span className="hidden text-sm text-stone-500 group-hover:text-stone-700 sm:inline">
              Operations Management
            </span>
          </Link>
          {!isHome && (
            <Link
              to="/"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-garnet-800 hover:bg-garnet-50"
            >
              &larr; All demos
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-4 py-4 text-xs text-stone-400 sm:px-6">
          <span>
            MGSC 395 · Operations Management · Darla Moore School of Business
          </span>
          {/* quiet door to the instructor page: a shushing face */}
          <Link
            to="/behind-the-scenes"
            title="Behind the scenes, for instructors"
            aria-label="Behind the scenes, for instructors"
            className="rounded-full p-1 text-stone-300 transition hover:bg-garnet-50 hover:text-garnet-800"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9.2" />
              <path d="M8.2 9.6h1.6M14.2 9.6h1.6" />
              <path d="M10.2 14.4h3.6" />
              {/* the finger over the lips */}
              <path d="M12 11.6v8" strokeWidth="2.6" />
            </svg>
          </Link>
        </div>
      </footer>
    </div>
  )
}
