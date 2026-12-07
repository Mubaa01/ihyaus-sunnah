import { Link } from "react-router-dom"
import { FiArrowLeft, FiHome } from "react-icons/fi"

const NotFoundPage = () => {
  return (
    <section className="flex min-h-[60vh] items-center bg-brand-50 py-20">
      <div className="container-custom text-center">
        <p className="text-7xl font-bold text-primary md:text-9xl">404</p>
        <h1 className="mt-4 text-3xl font-bold text-primary md:text-5xl">Page not found</h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg">
          The page may have moved or is no longer available. Use one of the links below to continue.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary gap-2">
            <FiHome aria-hidden="true" />
            Home
          </Link>
          <Link to="/programs" className="btn-secondary gap-2">
            Browse programs
          </Link>
          <button type="button" onClick={() => window.history.back()} className="btn-dark-outline gap-2">
            <FiArrowLeft aria-hidden="true" />
            Go back
          </button>
        </div>
      </div>
    </section>
  )
}

export default NotFoundPage
