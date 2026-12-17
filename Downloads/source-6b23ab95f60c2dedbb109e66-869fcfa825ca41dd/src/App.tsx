import { Navigate, Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import ContentLibrary from './pages/ContentLibrary'
import AIAgent from './pages/AIAgent'
import NotFound from './pages/NotFound'
import { AppShell } from './components/app/AppShell'
import MemoryExplorer from './pages/MemoryExplorer'
import LearningEvolution from './pages/LearningEvolution'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      <Route path="/app" element={<AppShell />}>
        <Route index element={<Navigate to="/app/dashboard" replace />} />

        <Route path="dashboard" element={<Dashboard />} />
        <Route path="content" element={<ContentLibrary />} />
        <Route path="agent" element={<AIAgent />} />
        <Route path="memory" element={<MemoryExplorer />} />
        <Route path="learning" element={<LearningEvolution />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}