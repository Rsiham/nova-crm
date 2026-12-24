import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react'
import {
  Building2,
  User,
  CalendarDays,
  GripVertical,
  Plus,
  Pencil,
  Trash2
} from 'lucide-react'

import type {
  Opportunity,
  OpportunityStage,
  OpportunityRequest
} from '../types/opportunity'

import {
  getOpportunities,
  updateOpportunityStage,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity
} from '../services/opportunityService'

import OpportunityForm from '../components/OpportunityForm'
import './Pipeline.css'

const stages: {
  value: OpportunityStage
  label: string
  color: string
}[] = [
  { value: 'NEW', label: 'New', color: '#94a3b8' },
  { value: 'QUALIFIED', label: 'Qualified', color: '#3b82f6' },
  { value: 'PROPOSAL', label: 'Proposal', color: '#8b5cf6' },
  { value: 'NEGOTIATION', label: 'Negotiation', color: '#f59e0b' },
  { value: 'WON', label: 'Won', color: '#16a34a' },
  { value: 'LOST', label: 'Lost', color: '#ef4444' }
]

const formatMoney = (amount: number) =>
  new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)

export default function Pipeline() {
  const { canEdit } = useAuth()
  const [opportunities, setOpportunities] =
    useState<Opportunity[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [moving, setMoving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [editingOpportunity, setEditingOpportunity] =
    useState<Opportunity | null>(null)

  const [draggedId, setDraggedId] =
    useState<number | null>(null)

  const [activeStage, setActiveStage] =
    useState<OpportunityStage | null>(null)

  useEffect(() => {
    let active = true

    getOpportunities()
      .then(data => {
        if (active) setOpportunities(data)
      })
      .catch(err => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function moveOpportunity(
    id: number,
    stage: OpportunityStage
  ) {
    if (moving || deleting || showForm) return

    const current = opportunities.find(
      opportunity => opportunity.id === id
    )

    if (!current || current.stage === stage) return

    setMoving(true)
    setError('')

    try {
      const updated =
        await updateOpportunityStage(id, stage)

      setOpportunities(previous =>
        previous.map(opportunity =>
          opportunity.id === id
            ? updated
            : opportunity
        )
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update opportunity'
      )
    } finally {
      setMoving(false)
    }
  }

  async function handleSave(data: OpportunityRequest) {
    if (editingOpportunity) {
      const updated = await updateOpportunity(
        editingOpportunity.id,
        data
      )

      setOpportunities(previous =>
        previous.map(deal =>
          deal.id === updated.id ? updated : deal
        )
      )
    } else {
      const created = await createOpportunity(data)

      setOpportunities(previous => [
        ...previous,
        created
      ])
    }

    setShowForm(false)
    setEditingOpportunity(null)
  }

  async function handleDelete(deal: Opportunity) {
    if (deleting || moving || showForm) return

    if (!window.confirm(`Delete ${deal.title}?`)) {
      return
    }

    setDeleting(true)
    setError('')

    try {
      await deleteOpportunity(deal.id)

      setOpportunities(previous =>
        previous.filter(item => item.id !== deal.id)
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to delete opportunity'
      )
    } finally {
      setDeleting(false)
    }
  }

  const openDeals = opportunities.filter(
    opportunity =>
      opportunity.stage !== 'WON' &&
      opportunity.stage !== 'LOST'
  )

  const pipelineValue = openDeals.reduce(
    (total, opportunity) =>
      total + opportunity.amount,
    0
  )

  const wonRevenue = opportunities
    .filter(opportunity => opportunity.stage === 'WON')
    .reduce(
      (total, opportunity) =>
        total + opportunity.amount,
      0
    )

  return (
    <section className="pipeline-page">
      <header className="pipeline-header">
        <div>
          <h1>Sales Pipeline</h1>
          <p>Manage and track your sales opportunities.</p>
        </div>

        <button
          className="pipeline-add-button"
          disabled={!canEdit || loading || moving || deleting || showForm}
          onClick={() => {
            setEditingOpportunity(null)
            setShowForm(true)
          }}
        >
          <Plus size={18} />
          Add Opportunity
        </button>
      </header>

      {showForm && (
        <OpportunityForm
          key={editingOpportunity?.id ?? 'new'}
          opportunity={editingOpportunity ?? undefined}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false)
            setEditingOpportunity(null)
          }}
        />
      )}

      {error && (
        <p className="pipeline-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading opportunities...</p>
      ) : (
        <>
          <div className="pipeline-stats">
            <div className="pipeline-stat">
              <span>Open deals</span>
              <strong>{openDeals.length}</strong>
            </div>

            <div className="pipeline-stat">
              <span>Pipeline value</span>
              <strong>{formatMoney(pipelineValue)}</strong>
            </div>

            <div className="pipeline-stat">
              <span>Won revenue</span>
              <strong>{formatMoney(wonRevenue)}</strong>
            </div>
          </div>

          <div className="pipeline-board">
            {stages.map(stage => {
              const deals = opportunities.filter(
                opportunity =>
                  opportunity.stage === stage.value
              )

              return (
                <div
                  key={stage.value}
                  className={
                    'pipeline-column' +
                    (activeStage === stage.value
                      ? ' pipeline-column-active'
                      : '')
                  }
                  style={{ borderTopColor: stage.color }}
                  onDragOver={event => {
                    event.preventDefault()
                    setActiveStage(stage.value)
                  }}
                  onDragLeave={event => {
                    if (!event.currentTarget.contains(
                      event.relatedTarget as Node | null
                    )) {
                      setActiveStage(null)
                    }
                  }}
                  onDrop={event => {
                    if (!canEdit) return
                    event.preventDefault()

                    if (draggedId !== null) {
                      void moveOpportunity(
                        draggedId,
                        stage.value
                      )
                    }

                    setDraggedId(null)
                    setActiveStage(null)
                  }}
                >
                  <div className="pipeline-column-header">
                    <strong>{stage.label}</strong>
                    <span>{deals.length}</span>
                  </div>

                  <div className="pipeline-column-total">
                    {formatMoney(
                      deals.reduce(
                        (total, deal) => total + deal.amount,
                        0
                      )
                    )}
                  </div>

                  {deals.map(deal => (
                    <article
                      key={deal.id}
                      className="pipeline-deal"
                      draggable={canEdit && !moving && !deleting && !showForm}
                      onDragStart={event => {
                        setDraggedId(deal.id)
                        event.dataTransfer.setData(
                          'text/plain',
                          String(deal.id)
                        )
                        event.dataTransfer.effectAllowed = 'move'
                      }}
                      onDragEnd={() => {
                        setDraggedId(null)
                        setActiveStage(null)
                      }}
                    >
                      <div className="pipeline-deal-title">
                        <strong>{deal.title}</strong>
                        <GripVertical size={16} />
                      </div>

                      <div className="pipeline-deal-amount">
                        {formatMoney(deal.amount)}
                      </div>

                      {deal.companyName && (
                        <p>
                          <Building2 size={14} />
                          {deal.companyName}
                        </p>
                      )}

                      {deal.contactName && (
                        <p>
                          <User size={14} />
                          {deal.contactName}
                        </p>
                      )}

                      {deal.expectedCloseDate && (
                        <p>
                          <CalendarDays size={14} />
                          {deal.expectedCloseDate}
                        </p>
                      )}

                      <select
                        aria-label={`Stage of ${deal.title}`}
                        value={deal.stage}
                        disabled={!canEdit || moving || deleting || showForm}
                        onChange={event =>
                          void moveOpportunity(
                            deal.id,
                            event.target.value as OpportunityStage
                          )
                        }
                      >
                        {stages.map(option => (
                          <option
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>

                      <div className="pipeline-deal-actions">
                        <button
                          type="button"
                          title="Edit opportunity"
                          aria-label={`Edit ${deal.title}`}
                          disabled={!canEdit || moving || deleting || showForm}
                          onClick={() => {
                            setEditingOpportunity(deal)
                            setShowForm(true)
                          }}
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        <button
                          type="button"
                          className="pipeline-delete-button"
                          title="Delete opportunity"
                          aria-label={`Delete ${deal.title}`}
                          disabled={!canEdit || moving || deleting || showForm}
                          onClick={() => void handleDelete(deal)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </article>
                  ))}

                  {deals.length === 0 && (
                    <p className="pipeline-empty">
                      No opportunities
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}
