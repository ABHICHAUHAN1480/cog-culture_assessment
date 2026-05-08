import { Icon } from './Icons'

export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-700">
        <Icon name="loader" className="h-6 w-6 animate-spin" />
      </div>
      <div>
        <p className="font-semibold text-slate-950">Verification in progress</p>
        <p className="mt-1 text-sm leading-5 text-slate-500">
          Extracted claims are being checked against available evidence.
        </p>
      </div>
    </div>
  )
}
