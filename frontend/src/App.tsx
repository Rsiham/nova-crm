import { lazy, Suspense } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthProvider'
import SettingsProvider from './context/SettingsProvider'

import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './layouts/MainLayout'

const Login = lazy(() => import('./pages/Login'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Contacts = lazy(() => import('./pages/Contacts'))
const Companies = lazy(() => import('./pages/Companies'))
const Pipeline = lazy(() => import('./pages/Pipeline'))
const Tasks = lazy(() => import('./pages/Tasks'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Settings = lazy(() => import('./pages/Settings'))

function PageLoader() {
  return (
    <div
      role="status"
      style={{
        minHeight: '40vh',
        display: 'grid',
        placeItems: 'center',
        color: '#7c3aed',
        fontWeight: 500,
      }}
    >
      Loading NovaCRM...
    </div>
  )
}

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
        <Suspense fallback={<PageLoader />}>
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
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}
