import { FaExclamationTriangle, FaRedo, FaSpinner } from "react-icons/fa"

export const LoadingState = ({ label = "Loading..." }) => (
  <div role="status" aria-live="polite" className="rounded-2xl border border-neutral-100 bg-white p-10 text-center shadow-soft">
    <FaSpinner className="mx-auto mb-4 animate-spin text-2xl text-primary" aria-hidden="true" />
    <p className="font-semibold text-primary">{label}</p>
  </div>
)

export const ErrorState = ({ message = "We could not load this content.", onRetry }) => (
  <div role="alert" className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center text-red-700">
    <FaExclamationTriangle className="mx-auto mb-3 text-xl" aria-hidden="true" />
    <p>{message}</p>
    {onRetry && (
      <button type="button" onClick={onRetry} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2 font-semibold text-white transition hover:bg-red-800">
        <FaRedo aria-hidden="true" /> Try again
      </button>
    )}
  </div>
)

export const EmptyState = ({ title = "Nothing found", message = "Try adjusting your filters." }) => (
  <div className="rounded-2xl border border-neutral-100 bg-white p-12 text-center shadow-soft">
    <p className="text-xl font-semibold text-primary">{title}</p>
    <p className="mt-2 text-neutral-600">{message}</p>
  </div>
)
