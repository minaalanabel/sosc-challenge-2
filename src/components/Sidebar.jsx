import { PAGES } from '../pages'
import Icon from './Icon'

// The page list lives in src/pages/index.js, so adding a page there
// automatically adds it to the sidebar.
export default function Sidebar({ activeId, onNavigate }) {
  const groups = [...new Set(PAGES.map((page) => page.group))]

  return (
    <nav aria-label="Sections" className="space-y-7">
      {groups.map((group) => (
        <div key={group}>
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            {group}
          </p>
          <ul className="mt-2 space-y-1">
            {PAGES.filter((page) => page.group === group).map((page) => {
              const active = page.id === activeId
              return (
                <li key={page.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(page.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                      active
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      name={page.icon}
                      className={`h-4.5 w-4.5 shrink-0 ${
                        active ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                    {page.nav}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
