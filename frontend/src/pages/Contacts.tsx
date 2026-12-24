import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react'
import { Search, Users, Plus, Pencil, Trash2 } from 'lucide-react'
import type { Contact, ContactRequest } from '../types/contact'
import { getContacts, createContact, updateContact, deleteContact } from '../services/contactService'
import ContactForm from '../components/ContactForm'
import './Contacts.css'

export default function Contacts() {
  const { canEdit } = useAuth()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [editingContact, setEditingContact] =
    useState<Contact | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadContacts() {
      try {
        const data = await getContacts()
        if (active) setContacts(data)
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load contacts'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadContacts()

    return () => {
      active = false
    }
  }, [])

  async function handleCreate(data: ContactRequest) {
    const newContact = await createContact(data)
    setContacts(previous => [...previous, newContact])
    setSearch('')
    setStatus('All')
    setShowForm(false)
  }

  async function handleUpdate(data: ContactRequest) {
    if (!editingContact) return

    const updated = await updateContact(editingContact.id, data)

    setContacts(previous =>
      previous.map(c => c.id === updated.id ? updated : c)
    )

    setEditingContact(null)
  }

  async function handleDelete(contact: Contact) {
    if (deleting) return

    if (!window.confirm(
      `Delete ${contact.firstName} ${contact.lastName}?`
    )) return

    setDeleting(true)
    setActionError('')

    try {
      await deleteContact(contact.id)
      setContacts(previous =>
        previous.filter(c => c.id !== contact.id)
      )
    } catch (err) {
      setActionError(err instanceof Error
        ? err.message : 'Unable to delete contact')
    } finally {
      setDeleting(false)
    }
  }

  const filteredContacts = contacts.filter(contact => {
    const text = [
      contact.firstName,
      contact.lastName,
      contact.email,
      contact.company
    ].filter(Boolean).join(' ').toLowerCase()

    return text.includes(search.toLowerCase().trim()) &&
      (status === 'All' || contact.status === status)
  })

  return (
    <section className="contacts-page">
      <div className="contacts-page-header">
        <div>
          <h1>Contacts</h1>
          <p>Manage your customer relationships.</p>
        </div>

        <button
          className="contact-primary-button add-contact-button"
          onClick={() => setShowForm(true)}
          disabled={!canEdit || loading || !!error}
        >
          <Plus size={18} />
          Add Contact
        </button>
      </div>

      {showForm && (
        <ContactForm
          onSave={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingContact && (
        <ContactForm
          key={editingContact.id}
          contact={editingContact}
          onSave={handleUpdate}
          onCancel={() => setEditingContact(null)}
        />
      )}

      {actionError && <p role="alert">{actionError}</p>}

      <div className="contacts-panel">
        <div className="contacts-toolbar">
          <div className="contacts-search">
            <Search size={18} />
            <input
              aria-label="Search contacts"
              placeholder="Search contacts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter by status"
            value={status}
            onChange={e => setStatus(e.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="LEAD">Lead</option>
            <option value="PROSPECT">Prospect</option>
            <option value="CUSTOMER">Customer</option>
          </select>
        </div>

        <div className="contacts-count">
          <Users size={16} />
          {filteredContacts.length} contacts
        </div>

        {loading && <p role="status">Loading contacts...</p>}
        {error && <p role="alert">{error}</p>}

        <div className="contacts-table-wrapper">
          <table className="contacts-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredContacts.map(contact => (
                <tr key={contact.id}>
                  <td>
                    <div className="contact-name">
                      <span className="contact-avatar">
                        {contact.firstName[0]}{contact.lastName[0]}
                      </span>
                      <div>
                        <strong>
                          {contact.firstName} {contact.lastName}
                        </strong>
                        <small>{contact.jobTitle}</small>
                      </div>
                    </div>
                  </td>
                  <td>{contact.email || '—'}</td>
                  <td>{contact.company || '—'}</td>
                  <td>{contact.phone || '—'}</td>
                  <td>
                    <span className={`contact-status ${contact.status.toLowerCase()}`}>
                      {contact.status.charAt(0) + contact.status.slice(1).toLowerCase()}
                    </span>
                  </td>
                  <td>
                    <div className="contact-row-actions">
                      <button
                        className="edit-contact"
                        title="Edit contact"
                        aria-label="Edit contact"
                        disabled={!canEdit || deleting}
                        onClick={() => setEditingContact(contact)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="delete-contact"
                        title="Delete contact"
                        aria-label="Delete contact"
                        disabled={!canEdit || deleting}
                        onClick={() => handleDelete(contact)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && !error && filteredContacts.length === 0 && (
                <tr>
                  <td colSpan={6}>No contacts found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
