import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import type {
  Opportunity,
  OpportunityRequest,
  OpportunityStage
} from '../types/opportunity'

import type { Company } from '../types/company'
import type { Contact } from '../types/contact'

import { getCompanies } from '../services/companyService'
import { getContacts } from '../services/contactService'

import './OpportunityForm.css'

interface Props {
  opportunity?: Opportunity
  onSave: (data: OpportunityRequest) => Promise<void>
  onCancel: () => void
}

const stages: OpportunityStage[] = [
  'NEW',
  'QUALIFIED',
  'PROPOSAL',
  'NEGOTIATION',
  'WON',
  'LOST'
]

export default function OpportunityForm({
  opportunity,
  onSave,
  onCancel
}: Props) {

  const [title, setTitle] =
    useState(opportunity?.title ?? '')

  const [description, setDescription] =
    useState(opportunity?.description ?? '')

  const [amount, setAmount] =
    useState(String(opportunity?.amount ?? ''))

  const [stage, setStage] =
    useState<OpportunityStage>(
      opportunity?.stage ?? 'NEW'
    )

  const [companyId, setCompanyId] =
    useState<number | null>(
      opportunity?.companyId ?? null
    )

  const [contactId, setContactId] =
    useState<number | null>(
      opportunity?.contactId ?? null
    )

  const [expectedCloseDate, setExpectedCloseDate] =
    useState(opportunity?.expectedCloseDate ?? '')

  const [companies, setCompanies] =
    useState<Company[]>([])

  const [contacts, setContacts] =
    useState<Contact[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([
      getCompanies(),
      getContacts()
    ])
      .then(([companyData, contactData]) => {
        if (!active) return
        setCompanies(companyData)
        setContacts(contactData)
      })
      .catch(err => {
        if (active) setLoadError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const filteredContacts = contacts.filter(
    contact =>
      companyId === null ||
      contact.companyId === companyId
  )

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (saving || loading || loadError) return

    if (!title.trim()) {
      setError('Title is required')
      return
    }

    const numericAmount = Number(amount)

    if (
      !amount.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount < 0
    ) {
      setError('Enter a valid amount')
      return
    }

    setSaving(true)
    setError('')

    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        amount: numericAmount,
        stage,
        companyId,
        contactId,
        expectedCloseDate: expectedCloseDate || null
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save opportunity'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="opportunity-modal-overlay">
      <div
        className="opportunity-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="opportunity-form-title"
      >
        <h2 id="opportunity-form-title">
          {opportunity
            ? 'Edit Opportunity'
            : 'Add Opportunity'}
        </h2>

        {(error || loadError) && (
          <p className="opportunity-form-error" role="alert">
            {error || loadError}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="opportunity-form-grid">

            <label className="opportunity-full">
              Opportunity title *
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
                maxLength={255}
                autoFocus
              />
            </label>

            <label className="opportunity-full">
              Description
              <textarea
                value={description}
                onChange={e =>
                  setDescription(e.target.value)
                }
                maxLength={2000}
                rows={3}
              />
            </label>

            <label>
              Amount (CAD) *
              <input
                type="number"
                min="0"
                max="9999999999999.99"
                step="0.01"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
              />
            </label>

            <label>
              Stage *
              <select
                value={stage}
                onChange={e =>
                  setStage(e.target.value as OpportunityStage)
                }
              >
                {stages.map(value => (
                  <option key={value} value={value}>
                    {value.charAt(0) +
                      value.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Company
              <select
                disabled={loading || saving || !!loadError}
                value={companyId ?? ''}
                onChange={e => {
                  setCompanyId(
                    e.target.value
                      ? Number(e.target.value)
                      : null
                  )
                  setContactId(null)
                }}
              >
                <option value="">No company</option>

                {companies.map(company => (
                  <option
                    key={company.id}
                    value={company.id}
                  >
                    {company.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Contact
              <select
                disabled={loading || saving || !!loadError}
                value={contactId ?? ''}
                onChange={e =>
                  setContactId(
                    e.target.value
                      ? Number(e.target.value)
                      : null
                  )
                }
              >
                <option value="">No contact</option>

                {filteredContacts.map(contact => (
                  <option
                    key={contact.id}
                    value={contact.id}
                  >
                    {contact.firstName} {contact.lastName}
                  </option>
                ))}
              </select>
            </label>

            <label className="opportunity-full">
              Expected close date
              <input
                type="date"
                value={expectedCloseDate}
                onChange={e =>
                  setExpectedCloseDate(e.target.value)
                }
              />
            </label>

          </div>

          <div className="opportunity-form-actions">
            <button
              type="button"
              className="opportunity-cancel"
              onClick={onCancel}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="opportunity-save"
              disabled={saving || loading || !!loadError}
            >
              {saving ? 'Saving...' : 'Save Opportunity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
