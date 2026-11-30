import { useEffect } from 'react'
import Scene from './scene/Scene'
import { VIEWS } from './scene/Scene'
import { useStore } from './store'
import { TopBar, Sidebar, StatusBar } from './ui/Panels'
import Inspector from './ui/Inspector'
import CommandMenu from './ui/CommandMenu'

function useShortcuts() {
  useEffect(() => {
    const onKey = (e) => {
      const s = useStore.getState()
      const k = e.key.toLowerCase()
      if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); return s.set({ cmd: !s.cmd }) }
      if (s.cmd || e.ctrlKey || e.metaKey || /input|select|textarea/i.test(e.target.tagName)) return
      const views = Object.keys(VIEWS)
      if (views[+e.key - 1]) return s.setView(views[+e.key - 1])
      if (k === 'b') s.set({ mode: s.mode === 'bed' ? 'sofa' : 'bed' })
      else if (k === 'd') s.set({ dims: !s.dims })
      else if (k === 'm') s.set({ measuring: !s.measuring, measure: [], selected: null })
      else if (k === 'escape') s.set({ selected: null, measuring: false, measure: [] })
      else if (s.selected && s.items[s.selected]) {
        const id = s.selected, it = s.items[id]
        if (k === 'r' && it.rotatable) s.setItem(id, { rot: (it.rot + 90) % 360 })
        else if (k === 'h' && !it.structural) s.toggleHidden(id)
        else if (k.startsWith('arrow') && it.movable) {
          e.preventDefault()
          const step = e.shiftKey ? 10 : 1
          const cur = id === 'chair' && s.mode === 'bed' ? (s.chairBed || { x: s.items.sofa.x - s.items.sofa.w / 2 - 28, y: it.y }) : it
          s.setItem(id, { x: cur.x + (k === 'arrowleft' ? -step : k === 'arrowright' ? step : 0), y: cur.y + (k === 'arrowup' ? -step : k === 'arrowdown' ? step : 0) })
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

export default function App() {
  useShortcuts()
  const measuring = useStore((s) => s.measuring)
  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <TopBar />
        <div className="body">
          <div className="viewport">
            <Scene />
            {measuring && <div className="toast">Measure: click two points. Corners snap. Esc to exit.</div>}
            <StatusBar />
          </div>
          <Inspector />
        </div>
      </main>
      <CommandMenu />
    </div>
  )
}
