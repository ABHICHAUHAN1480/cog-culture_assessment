import { useState } from 'react'

import { Icon } from './Icons'

const statusStyles = {
  VERIFIED: {
    label: 'Verified',
    badge: 'bg-emerald-100 text-emerald-800',
    bar: 'bg-emerald-500',
    border: 'border-emerald-200',
  },
  INACCURATE: {
    label: 'Needs review',
    badge: 'bg-amber-100 text-amber-800',
    bar: 'bg-amber-500',
    border: 'border-amber-200',
  },
  FALSE: {
    label: 'False',
    badge: 'bg-red-100 text-red-800',
    bar: 'bg-red-500',
    border: 'border-red-200',
  },
  UNKNOWN: {
    label: 'Unknown',
    badge: 'bg-slate-100 text-slate-700',
    bar: 'bg-slate-400',
    border: 'border-slate-200',
  },
}

export default function ClaimCard({ claim, index }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const status = claim.status || 'UNKNOWN'
  const styles = statusStyles[status] || statusStyles.UNKNOWN
  const confidence = Number.isFinite(Number(claim.confidence))
    ? Math.max(0, Math.min(100, Number(claim.confidence)))
    : 0

  return (
    <article className={`overflow-hidden rounded-lg border bg-white shadow-sm ${styles.border}`}>
      <button
        type="button"
        onClick={() => setIsExpanded((value) => !value)}
        aria-expanded={isExpanded}
        className="grid w-full gap-4 p-5 text-left transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:ring-inset md:grid-cols-[1fr_180px_auto]"
      >
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              Claim {index}
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles.badge}`}>
              {styles.label}
            </span>
          </div>
          <p className="text-base font-semibold leading-7 text-slate-950">{claim.claim}</p>
        </div>

        <div className="self-center">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Confidence</span>
            <span className="text-slate-950">{confidence}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full ${styles.bar}`} style={{ width: `${confidence}%` }} />
          </div>
        </div>

        <div className="self-center justify-self-start rounded-full border border-slate-200 p-2 text-slate-500 md:justify-self-end">
          <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} className="h-4 w-4" />
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-slate-200 px-5 py-5">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(240px,320px)]">
            <div>
              <h3 className="text-sm font-semibold text-slate-950">Explanation</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {claim.explanation || 'No explanation was returned for this claim.'}
              </p>
            </div>

            <div className="space-y-4">
              {claim.correct_fact && (
                <div className="rounded-lg border border-teal-200 bg-teal-50 p-4">
                  <h3 className="text-sm font-semibold text-teal-950">Correct Information</h3>
                  <p className="mt-2 text-sm leading-6 text-teal-800">{claim.correct_fact}</p>
                </div>
              )}

              {claim.source_url && (
                <a
                  href={claim.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:ring-offset-2"
                >
                  <Icon name="link" className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">Open source</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  )
}
