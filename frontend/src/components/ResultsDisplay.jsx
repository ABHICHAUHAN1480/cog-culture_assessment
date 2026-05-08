import { useState } from 'react'

import ClaimCard from './ClaimCard'
import { Icon } from './Icons'

const filters = ['ALL', 'VERIFIED', 'INACCURATE', 'FALSE']

export default function ResultsDisplay({ results, onReset }) {
  const [activeFilter, setActiveFilter] = useState('ALL')

  const claims = Array.isArray(results?.results) ? results.results : []
  const summary = results?.summary || {}

  const derivedCounts = claims.reduce(
    (acc, claim) => {
      const status = claim.status || 'UNKNOWN'
      acc[status] = (acc[status] || 0) + 1
      return acc
    },
    { VERIFIED: 0, INACCURATE: 0, FALSE: 0 },
  )
  const counts = {
    total: summary.total_claims ?? claims.length,
    verified: summary.verified ?? derivedCounts.VERIFIED,
    inaccurate: summary.inaccurate ?? derivedCounts.INACCURATE,
    falseClaims: summary.false ?? derivedCounts.FALSE,
  }

  const accuracy = counts.total ? Math.round((counts.verified / counts.total) * 100) : 0
  const filteredClaims = claims
    .map((claim, index) => ({ claim, originalIndex: index + 1 }))
    .filter(({ claim }) => activeFilter === 'ALL' || claim.status === activeFilter)

  const statCards = [
    { label: 'Total claims', value: counts.total, tone: 'border-slate-200 bg-white text-slate-950' },
    { label: 'Verified', value: counts.verified, tone: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
    { label: 'Needs review', value: counts.inaccurate, tone: 'border-amber-200 bg-amber-50 text-amber-900' },
    { label: 'False', value: counts.falseClaims, tone: 'border-red-200 bg-red-50 text-red-900' },
  ]

  return (
    <div className="space-y-7">
      <section className="grid gap-4 md:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className={`rounded-lg border p-5 shadow-sm ${card.tone}`}>
            <p className="text-sm font-medium opacity-80">{card.label}</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight">{card.value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Overall Accuracy</h2>
            <p className="mt-1 text-sm text-slate-500">
              {counts.verified.toLocaleString()} of {counts.total.toLocaleString()} claims are verified.
            </p>
          </div>
          <div className="text-4xl font-semibold tracking-tight text-slate-950">{accuracy}%</div>
        </div>
        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-teal-600 transition-all duration-500"
            style={{ width: `${accuracy}%` }}
          />
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Claim Review
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Expand a claim to inspect the explanation, correction, and source.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-slate-300 focus:ring-offset-2 ${
                  activeFilter === filter
                    ? 'bg-slate-950 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {filter === 'ALL' ? 'All' : filter.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {filteredClaims.length ? (
          <div className="space-y-3">
            {filteredClaims.map(({ claim, originalIndex }) => (
              <ClaimCard key={`${claim.claim}-${originalIndex}`} claim={claim} index={originalIndex} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
            No claims match this filter.
          </div>
        )}
      </section>

      <div className="flex justify-center">
        <button
          onClick={onReset}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:ring-offset-2"
        >
          <Icon name="refresh" className="h-4 w-4" />
          Check Another PDF
        </button>
      </div>
    </div>
  )
}
