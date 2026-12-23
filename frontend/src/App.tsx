import Settings from './pages/Settings'
import SettingsProvider from './context/SettingsProvider'
import Analytics from "./pages/Analytics"
import Tasks from "./pages/Tasks"
import Pipeline from "./pages/Pipeline"
import Companies from "./pages/Companies"
import Contacts from "./pages/Contacts"
import Dashboard from "./pages/Dashboard"
import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom'

import MainLayout from './layouts/MainLayout'

function PlaceholderPage({ title }: { title: string }) {
  return (
    <section>
      <h1>{title}</h1>
      <p>This module is under development.</p>
    </section>
  )
}

export default function App() {
  return (
    <SettingsProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="contacts" element={<Contacts />} />
          <Route path="companies" element={<Companies />} />
          <Route path="pipeline" element={<Pipeline />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<PlaceholderPage title="Page not found" />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </SettingsProvider>
  )
}
