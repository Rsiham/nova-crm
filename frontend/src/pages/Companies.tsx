import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react'
import {
  Search, Building2, Plus, Pencil,
  Trash2, Mail, Phone, Globe, MapPin
} from 'lucide-react'
import type { Company, CompanyRequest } from '../types/company'
import {
  getCompanies,
  createCompany,
  updateCompany,
  deleteCompany
} from '../services/companyService'
import CompanyForm from '../components/CompanyForm'
import './Companies.css'

export default function Companies() {
  const { canEdit } = useAuth()
  const [companies, setCompanies] = useState<Company[]>([])
  const [editingCompany, setEditingCompany] =
    useState<Company | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadCompanies() {
      try {
        const data = await getCompanies()
        if (active) setCompanies(data)
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load companies'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadCompanies()

    return () => {
      active = false
    }
  }, [])

  async function handleCreate(data: CompanyRequest) {
    const newCompany = await createCompany(data)
    setCompanies(previous => [...previous, newCompany])
    setSearch('')
    setShowForm(false)
  }

  async function handleUpdate(data: CompanyRequest) {
    if (!editingCompany) return

    const updated = await updateCompany(
      editingCompany.id, data
    )

    setCompanies(previous =>
      previous.map(c =>
        c.id === updated.id ? updated : c
      )
    )

    setEditingCompany(null)
  }

  async function handleDelete(company: Company) {
    if (deleting) return

    if (!window.confirm(`Delete ${company.name}?`)) return

    setDeleting(true)
    setActionError('')

    try {
      await deleteCompany(company.id)

      setCompanies(previous =>
        previous.filter(c => c.id !== company.id)
      )
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to delete company'
      )
    } finally {
      setDeleting(false)
    }
  }

  const filteredCompanies = companies.filter(company => {
    const text = [
      company.name,
      company.industry,
      company.email,
      company.address
    ].filter(Boolean).join(' ').toLowerCase()

    return text.includes(search.toLowerCase().trim())
  })

  return (
    <section className="companies-page">
      <div className="companies-page-header">
        <div>
          <h1>Companies</h1>
          <p>Manage your business relationships.</p>
        </div>

        <button
          className="company-primary-button add-company-button"
          onClick={() => setShowForm(true)}
          disabled={!canEdit || loading || !!error || deleting}
        >
          <Plus size={18} />
          Add Company
        </button>
      </div>

      {showForm && (
        <CompanyForm
          onSave={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingCompany && (
        <CompanyForm
          key={editingCompany.id}
          company={editingCompany}
          onSave={handleUpdate}
          onCancel={() => setEditingCompany(null)}
        />
      )}

      {actionError && <p role="alert">{actionError}</p>}

      <div className="companies-summary">
        <Building2 size={24} />
        <div>
          <span>Total companies</span>
          <strong>{loading || error ? '—' : companies.length}</strong>
        </div>
      </div>

      <div className="companies-toolbar">
        <div className="companies-search">
          <Search size={18} />
          <input
            aria-label="Search companies"
            placeholder="Search companies..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <span className="companies-count">
          {filteredCompanies.length} companies
        </span>
      </div>

      {loading && <p role="status">Loading companies...</p>}
      {error && <p role="alert">{error}</p>}

      <div className="companies-grid">
        {filteredCompanies.map(company => (
          <article className="company-card" key={company.id}>
            <div className="company-card-header">
              <div className="company-icon">
                <Building2 size={24} />
              </div>

              <div className="company-card-title">
                <h3>{company.name}</h3>
                <p>{company.industry || 'No industry specified'}</p>
              </div>

              <div className="company-row-actions">
                <button
                  className="edit-company"
                  title="Edit company"
                  aria-label={`Edit ${company.name}`}
                  disabled={!canEdit || deleting}
                  onClick={() => setEditingCompany(company)}
                >
                  <Pencil size={16} />
                </button>

                <button
                  className="delete-company"
                  title="Delete company"
                  aria-label={`Delete ${company.name}`}
                  disabled={!canEdit || deleting}
                  onClick={() => handleDelete(company)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="company-card-details">
              <div>
                <Mail size={16} />
                <span>{company.email || '—'}</span>
              </div>

              <div>
                <Phone size={16} />
                <span>{company.phone || '—'}</span>
              </div>

              <div>
                <Globe size={16} />
                <span>{company.website || '—'}</span>
              </div>

              <div>
                <MapPin size={16} />
                <span>{company.address || '—'}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {!loading && !error && filteredCompanies.length === 0 && (
        <p className="companies-empty">No companies found.</p>
      )}
    </section>
  )
}
