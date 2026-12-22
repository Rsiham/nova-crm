import { useState } from 'react'
import { Search, Users } from 'lucide-react'
import type { Contact } from '../types/contact'
import './Contacts.css'

const initialContacts: Contact[] = [
  {
    id: 1,
    firstName: 'Emma',
    lastName: 'Wilson',
    email: 'emma@example.com',
    phone: '514-555-0101',
    company: 'Acme Solutions',
    jobTitle: 'Marketing Manager',
    status: 'Customer',
    createdAt: '2026-12-01'
  },
  {
    id: 2,
    firstName: 'James',
    lastName: 'Miller',
    email: 'james@example.com',
    phone: '514-555-0102',
    company: 'TechNova',
    jobTitle: 'CEO',
    status: 'Lead',
    createdAt: '2026-12-05'
  },
  {
    id: 3,
    firstName: 'Sarah',
    lastName: 'Chen',
    email: 'sarah@example.com',
    phone: '514-555-0103',
    company: 'Studio North',
    jobTitle: 'Designer',
    status: 'Prospect',
    createdAt: '2026-12-10'
  }
]

export default function Contacts() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')

  const filteredContacts = initialContacts.filter(contact => {
    const text = `${contact.firstName} ${contact.lastName} ${contact.email} ${contact.company}`.toLowerCase()

    return text.includes(search.toLowerCase().trim()) &&
      (status === 'All' || contact.status === status)
  })

  return (
    <section className="contacts-page">
      <h1>Contacts</h1>
      <p>Manage your customer relationships.</p>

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
            <option value="Lead">Lead</option>
            <option value="Prospect">Prospect</option>
            <option value="Customer">Customer</option>
          </select>
        </div>

        <div className="contacts-count">
          <Users size={16} />
          {filteredContacts.length} contacts
        </div>

        <div className="contacts-table-wrapper">
          <table className="contacts-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Phone</th>
                <th>Status</th>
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
                  <td>{contact.email}</td>
                  <td>{contact.company}</td>
                  <td>{contact.phone}</td>
                  <td>
                    <span className={`contact-status ${contact.status.toLowerCase()}`}>
                      {contact.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredContacts.length === 0 && (
                <tr>
                  <td colSpan={5}>No contacts found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <small>Demo data</small>
    </section>
  )
}
