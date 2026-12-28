import { useState } from 'react'
import Icon from './components/Icon'
import Sidebar from './components/Sidebar'
import { DEFAULT_PAGE_ID, PAGES } from './pages'

export default function App() {
  const [activeId, setActiveId] = useState(DEFAULT_PAGE_ID)
  const [menuOpen, setMenuOpen] = useState(false)

  const page = PAGES.find((item) => item.id === activeId) ?? PAGES[0]
  const PageComponent = page.component

  function navigate(id) {
    setActiveId(id)
    setMenuOpen(false)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to content
      </a>

      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate(DEFAULT_PAGE_ID)}
            className="flex items-center gap-2.5 rounded-lg text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Icon name="fork" className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-slate-900">
                ForkFix
              </span>
              <span className="hidden text-xs text-slate-500 sm:block">
                Sync your fork, understand conflicts
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div
            id="mobile-menu"
            className="border-t border-slate-200 bg-white px-4 py-5 sm:px-6 lg:hidden"
          >
            <Sidebar activeId={activeId} onNavigate={navigate} />
          </div>
        )}
      </header>

      <div className="mx-auto flex max-w-7xl">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 lg:block">
          <div className="sticky top-16 max-h-[calc(100vh-4rem)] overflow-y-auto px-4 py-8">
            <Sidebar activeId={activeId} onNavigate={navigate} />
          </div>
        </aside>

        {/* Main content */}
        <main
          id="main-content"
          className="min-w-0 flex-1 px-6 py-10 sm:px-10 lg:px-14"
        >
          <div className="mx-auto max-w-3xl">
            <div className="mb-8 border-b border-slate-200 pb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                {page.group}
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {page.title}
              </h1>
              <p className="mt-2 text-base leading-relaxed text-slate-600">
                {page.summary}
              </p>
            </div>

            <PageComponent />

            <p className="mt-12 border-t border-slate-200 pt-6 text-xs leading-relaxed text-slate-400">
              ForkFix is a learning tool. It never runs Git for you and never
              changes your repositories.
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
