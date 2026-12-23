import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthProvider'
import SettingsProvider from './context/SettingsProvider'

import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './layouts/MainLayout'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Contacts from './pages/Contacts'
import Companies from './pages/Companies'
import Pipeline from './pages/Pipeline'
import Tasks from './pages/Tasks'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'

function PlaceholderPage({ title }: { title: string }) {
  return (
    <section>
      <h1>{title}</h1>
      <p>This page could not be found.</p>
    </section>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>

            <Route
              path="/"
              element={
                <SettingsProvider>
                  <MainLayout />
                </SettingsProvider>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="contacts" element={<Contacts />} />
              <Route path="companies" element={<Companies />} />
              <Route path="pipeline" element={<Pipeline />} />
              <Route path="tasks" element={<Tasks />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="settings" element={<Settings />} />

              <Route
                path="*"
                element={
                  <PlaceholderPage title="Page not found" />
                }
              />

            </Route>

          </Route>

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
