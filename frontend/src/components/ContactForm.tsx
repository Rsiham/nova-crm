import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type {
  Contact,
  ContactRequest,
  ContactStatus
} from '../types/contact'
import type { Company } from '../types/company'
import { getCompanies } from '../services/companyService'
import './ContactForm.css'

interface ContactFormProps {
  contact?: Contact
  onSave: (data: ContactRequest) => Promise<void>
  onCancel: () => void
}

export default function ContactForm({
  contact,
  onSave,
  onCancel
}: ContactFormProps) {
  const [form, setForm] = useState<ContactRequest>({
    firstName: contact?.firstName ?? '',
    lastName: contact?.lastName ?? '',
    email: contact?.email ?? '',
    phone: contact?.phone ?? '',
    company: contact?.company ?? '',
    companyId: contact?.companyId ?? null,
    jobTitle: contact?.jobTitle ?? '',
    status: contact?.status ?? 'LEAD'
  })

  const [companies, setCompanies] = useState<Company[]>([])
  const [loadingCompanies, setLoadingCompanies] = useState(true)
  const [companyError, setCompanyError] = useState('')

  useEffect(() => {
    let active = true

    getCompanies()
      .then(data => {
        if (active) setCompanies(data)
      })
      .catch(() => {
        if (active) {
          setCompanyError('Unable to load companies')
        }
      })
      .finally(() => {
        if (active) setLoadingCompanies(false)
      })

    return () => {
      active = false
    }
  }, [])

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function updateField<K extends keyof ContactRequest>(
    field: K,
    value: ContactRequest[K]
  ) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }))
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (saving || loadingCompanies || companyError) return

    setSaving(true)
    setError('')

    try {
      await onSave({
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email?.trim() || null,
        phone: form.phone?.trim() || null,
        company: form.company?.trim() || null,
        jobTitle: form.jobTitle?.trim() || null
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save contact'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="contact-modal-overlay">
      <div
        className="contact-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-form-title"
      >
        <h2 id="contact-form-title">{contact ? 'Edit contact' : 'Add new contact'}</h2>
        <p>{contact ? 'Update contact information.' : 'Enter the information for your new contact.'}</p>

        <form onSubmit={handleSubmit}>
          <div className="contact-form-grid">
            <label>
              First name *
              <input
                required
                autoFocus
                value={form.firstName}
                onChange={e =>
                  updateField('firstName', e.target.value)
                }
              />
            </label>

            <label>
              Last name *
              <input
                required
                value={form.lastName}
                onChange={e =>
                  updateField('lastName', e.target.value)
                }
              />
            </label>

            <label>
              Email *
              <input
                type="email"
                required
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
                value={form.phone ?? ''}
                onChange={e =>
                  updateField('phone', e.target.value)
                }
              />
            </label>

            <label>
              Company
              <select
                disabled={loadingCompanies || !!companyError || saving}
                value={
                  form.companyId ??
                  (form.company ? 'legacy' : '')
                }
                onChange={e => {
                  const value = e.target.value
                  const selected = companies.find(
                    company => company.id === Number(value)
                  )

                  setForm(previous => ({
                    ...previous,
                    companyId: selected?.id ?? null,
                    company: selected?.name ?? null
                  }))
                }}
              >
                <option value="">
                  {loadingCompanies ? 'Loading...' : 'No company'}
                </option>

                {form.companyId === null && form.company && (
                  <option value="legacy" disabled>
                    {form.company} (unlinked)
                  </option>
                )}

                {companies.map(company => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Job title
              <input
                value={form.jobTitle ?? ''}
                onChange={e =>
                  updateField('jobTitle', e.target.value)
                }
              />
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={e =>
                  updateField(
                    'status',
                    e.target.value as ContactStatus
                  )
                }
              >
                <option value="LEAD">Lead</option>
                <option value="PROSPECT">Prospect</option>
                <option value="CUSTOMER">Customer</option>
              </select>
            </label>
          </div>

          {companyError && (
            <p className="contact-form-error" role="alert">
              {companyError}
            </p>
          )}

          {error && (
            <p className="contact-form-error" role="alert">
              {error}
            </p>
          )}

          <div className="contact-form-actions">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="contact-primary-button"
              disabled={saving || loadingCompanies || !!companyError}
            >
              {saving ? 'Saving...' : 'Save contact'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
