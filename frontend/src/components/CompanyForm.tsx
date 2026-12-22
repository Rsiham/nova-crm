import { useState } from 'react'
import type { FormEvent } from 'react'
import type {
  Company,
  CompanyRequest
} from '../types/company'
import './CompanyForm.css'

interface CompanyFormProps {
  company?: Company
  onSave: (data: CompanyRequest) => Promise<void>
  onCancel: () => void
}

export default function CompanyForm({
  company,
  onSave,
  onCancel
}: CompanyFormProps) {
  const [form, setForm] = useState<CompanyRequest>({
    name: company?.name ?? '',
    industry: company?.industry ?? '',
    website: company?.website ?? '',
    email: company?.email ?? '',
    phone: company?.phone ?? '',
    address: company?.address ?? ''
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function updateField<K extends keyof CompanyRequest>(
    field: K,
    value: CompanyRequest[K]
  ) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }))
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (saving) return

    if (!form.name.trim()) {
      setError('Company name is required')
      return
    }

    setSaving(true)
    setError('')

    try {
      await onSave({
        name: form.name.trim(),
        industry: form.industry?.trim() || null,
        website: form.website?.trim() || null,
        email: form.email?.trim() || null,
        phone: form.phone?.trim() || null,
        address: form.address?.trim() || null
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save company'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="company-modal-overlay">
      <div
        className="company-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="company-form-title"
      >
        <h2 id="company-form-title">
          {company ? 'Edit company' : 'Add new company'}
        </h2>

        <p>
          {company
            ? 'Update company information.'
            : 'Enter the information for your new company.'}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="company-form-grid">
            <label>
              Company name *
              <input
                required
                autoFocus
                maxLength={255}
                value={form.name}
                onChange={e =>
                  updateField('name', e.target.value)
                }
              />
            </label>

            <label>
              Industry
              <input
                maxLength={255}
                value={form.industry ?? ''}
                onChange={e =>
                  updateField('industry', e.target.value)
                }
              />
            </label>

            <label>
              Website
              <input
                type="url"
                placeholder="https://example.com"
                maxLength={255}
                value={form.website ?? ''}
                onChange={e =>
                  updateField('website', e.target.value)
                }
              />
            </label>

            <label>
              Email
              <input
                type="email"
                maxLength={255}
                value={form.email ?? ''}
                onChange={e =>
                  updateField('email', e.target.value)
                }
              />
            </label>

            <label>
              Phone
              <input
                type="tel"
                maxLength={255}
                value={form.phone ?? ''}
                onChange={e =>
                  updateField('phone', e.target.value)
                }
              />
            </label>

            <label>
              Address
              <input
                maxLength={255}
                value={form.address ?? ''}
                onChange={e =>
                  updateField('address', e.target.value)
                }
              />
            </label>
          </div>

          {error && (
            <p className="company-form-error" role="alert">
              {error}
            </p>
          )}

          <div className="company-form-actions">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="company-primary-button"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save company'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
