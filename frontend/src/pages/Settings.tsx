import { useAuth } from '../context/AuthContext'
import { getInitials, getFullName, getRoleLabel } from '../utils/userUtils'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Building2, Globe, Shield, Save, UserRound } from 'lucide-react'

import { useSettings } from '../context/SettingsContext'
import type { WorkspaceSettings } from '../types/settings'

import './Settings.css'

function SettingsForm({
  settings,
}: {
  settings: WorkspaceSettings
}) {
  const { saveSettings } = useSettings()
  const { isAdmin } = useAuth()

  const [workspaceName, setWorkspaceName] =
    useState(settings.workspaceName)

  const [timeZone, setTimeZone] =
    useState(settings.timeZone)

  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const timeZones = Array.from(new Set([
    'America/Toronto',
    'America/Vancouver',
    'America/New_York',
    'America/Los_Angeles',
    'Africa/Casablanca',
    'Europe/Paris',
    'Europe/London',
    settings.timeZone,
  ]))

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!isAdmin || saving) return

    setSaving(true)
    setSuccess('')
    setError('')

    try {
      await saveSettings({
        workspaceName: workspaceName.trim(),
        timeZone,
      })

      setWorkspaceName(workspaceName.trim())
      setSuccess('Settings saved successfully.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save settings'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="settings-card" onSubmit={handleSubmit}>
      <div className="settings-card-heading">
        <Building2 size={22} />
        <div>
          <h2>Workspace Settings</h2>
          <p>Manage your workspace preferences.</p>
        </div>
      </div>

      {!isAdmin && (
        <p>Only administrators can modify workspace settings.</p>
      )}

      <div className="settings-fields">
        <label>
          Workspace name
          <input
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            required
            maxLength={100}
            disabled={saving || !isAdmin}
          />
        </label>

        <label>
          Currency
          <input
            value={`${settings.currency} - Canadian Dollar`}
            readOnly
          />
          <small>Multi-currency support is not enabled.</small>
        </label>

        <label>
          <span className="settings-label">
            <Globe size={16} />
            Time zone
          </span>

          <select
            value={timeZone}
            onChange={(e) => setTimeZone(e.target.value)}
            disabled={saving || !isAdmin}
          >
            {timeZones.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <p className="settings-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="settings-success" role="status">
          {success}
        </p>
      )}

      <button
        type="submit"
        className="settings-save"
        disabled={saving || !isAdmin || !workspaceName.trim()}
      >
        <Save size={18} />
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  )
}

export default function Settings() {
  const { user } = useAuth()
  const { settings, loading, error } = useSettings()

  if (loading) return <p>Loading settings...</p>

  if (error || !settings) {
    return <p role="alert">{error || 'Settings unavailable'}</p>
  }

  return (
    <section className="settings-page">
      <header className="settings-heading">
        <h1>Settings</h1>
        <p>Manage your profile and application preferences.</p>
      </header>

      <section className="settings-card">
        <div className="settings-card-heading">
          <UserRound size={22} />
          <div>
            <h2>Profile</h2>
            <p>Your authenticated account</p>
          </div>
        </div>

        <div className="settings-profile">
          <div className="settings-avatar">{getInitials(user)}</div>
          <div>
            <strong>{getFullName(user)}</strong>
            <p>{user?.email}</p>
            <p>{getRoleLabel(user)}</p>
          </div>
        </div>

        <small>
          Profile editing is not available yet.
        </small>
      </section>

      <SettingsForm settings={settings} />

      <section className="settings-card">
        <div className="settings-card-heading">
          <Shield size={22} />
          <div>
            <h2>Security</h2>
            <p>Manage account security.</p>
          </div>
        </div>

        <button className="settings-secondary" disabled>
          Change Password
        </button>

        <small>
          JWT authentication is enabled. Password management is not available yet.
        </small>
      </section>
    </section>
  )
}
