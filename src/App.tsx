import { HashRouter, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { Cards } from './pages/Cards'
import { Dice } from './pages/Dice'
import { Home } from './pages/Home'
import { InvestigatorDetail, Investigators } from './pages/Investigators'
import { Monsters } from './pages/Monsters'
import { RuleDetail, Rules } from './pages/Rules'
import { ScenarioDetail, Scenarios } from './pages/Scenarios'
import { Search } from './pages/Search'
import { Settings } from './pages/Settings'
import { Turn } from './pages/Turn'

// HashRouter: works the same on static hosting, as an installed PWA and inside the Android WebView.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="rules" element={<Rules />} />
          <Route path="rules/:id" element={<RuleDetail />} />
          <Route path="monsters" element={<Monsters />} />
          <Route path="investigators" element={<Investigators />} />
          <Route path="investigators/:id" element={<InvestigatorDetail />} />
          <Route path="cards" element={<Cards />} />
          <Route path="scenarios" element={<Scenarios />} />
          <Route path="scenarios/:id" element={<ScenarioDetail />} />
          <Route path="dice" element={<Dice />} />
          <Route path="turn" element={<Turn />} />
          <Route path="search" element={<Search />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
