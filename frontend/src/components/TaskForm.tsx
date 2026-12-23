import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import type {
  Task,
  TaskRequest,
  TaskStatus,
  TaskPriority
} from '../types/task';

import type { Company } from '../types/company';
import type { Contact } from '../types/contact';
import type { Opportunity } from '../types/opportunity';

import { getCompanies } from '../services/companyService';
import { getContacts } from '../services/contactService';
import { getOpportunities } from '../services/opportunityService';

import './TaskForm.css';

interface Props {
  task?: Task;
  onSave: (data: TaskRequest) => Promise<void>;
  onCancel: () => void;
}

export default function TaskForm({
  task,
  onSave,
  onCancel
}: Props) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(
    task?.description ?? ''
  );

  const [status, setStatus] = useState<TaskStatus>(
    task?.status ?? 'PENDING'
  );

  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority ?? 'MEDIUM'
  );

  const [dueDate, setDueDate] = useState(task?.dueDate ?? '');

  const [companyId, setCompanyId] = useState<number | null>(
    task?.companyId ?? null
  );

  const [contactId, setContactId] = useState<number | null>(
    task?.contactId ?? null
  );

  const [opportunityId, setOpportunityId] =
    useState<number | null>(task?.opportunityId ?? null);

  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [opportunities, setOpportunities] =
    useState<Opportunity[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      getCompanies(),
      getContacts(),
      getOpportunities()
    ])
      .then(([companyData, contactData, opportunityData]) => {
        if (!active) return;

        setCompanies(companyData);
        setContacts(contactData);
        setOpportunities(opportunityData);
      })
      .catch((err) => {
        if (active) setLoadError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredContacts = contacts.filter(
    (contact) =>
      companyId === null || contact.companyId === companyId
  );

  function selectOpportunity(id: number | null) {
    setOpportunityId(id);

    const selected = opportunities.find(
      (opportunity) => opportunity.id === id
    );

    if (selected) {
      const linkedContact = contacts.find(
        (contact) => contact.id === selected.contactId
      );

      setCompanyId(
        selected.companyId ?? linkedContact?.companyId ?? null
      );

      setContactId(selected.contactId);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (saving || loading || loadError) return;

    setError('');

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setSaving(true);

    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        status,
        priority,
        dueDate: dueDate || null,
        companyId,
        contactId,
        opportunityId,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save task'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="task-modal-overlay">
      <div
        className="task-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
      >
        <h2 id="task-form-title">
          {task ? 'Edit Task' : 'Add Task'}
        </h2>

        <form onSubmit={handleSubmit}>
          {(error || loadError) && (
            <div className="task-form-error">
              {error || loadError}
            </div>
          )}

          <label>
            Title *
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={255}
              required
            />
          </label>

          <label>
            Description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              rows={3}
            />
          </label>

          <div className="task-form-grid">
            <label>
              Status
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as TaskStatus)
                }
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </label>

            <label>
              Priority
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as TaskPriority)
                }
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </label>
          </div>

          <label>
            Due date
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </label>

          <label>
            Opportunity
            <select
              disabled={loading || saving}
              value={opportunityId ?? ''}
              onChange={(e) =>
                selectOpportunity(
                  e.target.value ? Number(e.target.value) : null
                )
              }
            >
              <option value="">No opportunity</option>

              {opportunities.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>

          <label>
            Company
            <select
              disabled={loading || saving}
              value={companyId ?? ''}
              onChange={(e) => {
                setCompanyId(
                  e.target.value ? Number(e.target.value) : null
                );
                setContactId(null);
                setOpportunityId(null);
              }}
            >
              <option value="">No company</option>

              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Contact
            <select
              disabled={loading || saving}
              value={contactId ?? ''}
              onChange={(e) => {
                setContactId(
                  e.target.value ? Number(e.target.value) : null
                );
                setOpportunityId(null);
              }}
            >
              <option value="">No contact</option>

              {filteredContacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.firstName} {contact.lastName}
                </option>
              ))}
            </select>
          </label>

          <div className="task-form-actions">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || loading || Boolean(loadError)}
            >
              {saving ? 'Saving...' : 'Save Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
