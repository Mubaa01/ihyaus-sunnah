import { Link } from "react-router-dom"
import { FiArrowLeft, FiClock } from "react-icons/fi"

const FeatureUnavailablePage = ({ title, description }) => {
  return (
    <section className="flex min-h-[60vh] items-center bg-brand-50 py-20">
      <div className="container-custom text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-3xl text-primary">
          <FiClock aria-hidden="true" />
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-gold">
          Temporarily unavailable
        </p>
        <h1 className="mt-3 text-3xl font-bold text-primary md:text-5xl">{title}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
          {description}
        </p>
        <Link to="/" className="btn-primary mt-8 gap-2">
          <FiArrowLeft aria-hidden="true" />
          Return home
        </Link>
      </div>
    </section>
  )
}

export default FeatureUnavailablePage
