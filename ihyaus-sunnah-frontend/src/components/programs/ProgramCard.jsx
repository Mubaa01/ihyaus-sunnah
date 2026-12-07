import { motion } from "framer-motion"
import { Link } from "react-router-dom"
import { FaArrowRight, FaUsers } from "react-icons/fa"

const fallbackProgramImage =
  "https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80&w=1200&auto=format&fit=crop"

const ProgramCard = ({ program, index = 0 }) => {
  const detailId = program.slug || program._id || program.id
  const detailPath = detailId ? `/programs/${detailId}` : null
  const title = program.title || "Educational Program"
  const description =
    program.shortDescription ||
    "Structured learning, mentorship, and character development."
  const category = program.category || "Program"
  const status = program.status || "Active"
  const students = Number(
    program.stats?.totalStudents || program.enrollment?.enrolled || 0
  )
  const image = program.thumbnail || program.banner || fallbackProgramImage

  const getStatusStyle = (value) => {
    switch (value.toLowerCase()) {
      case "active":
        return "bg-emerald-500/15 text-emerald-600 border-emerald-500/20"
      case "upcoming":
        return "bg-amber-500/15 text-amber-600 border-amber-500/20"
      case "completed":
        return "bg-neutral-500/15 text-neutral-600 border-neutral-500/20"
      default:
        return "bg-primary/10 text-primary border-primary/20"
    }
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: "easeOut" }}
      whileHover={{ y: -6 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-card transition-all duration-500 hover:border-primary/10 hover:shadow-premium"
    >
      <div className="relative overflow-hidden p-2.5">
        <div className="relative overflow-hidden rounded-xl">
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.06] group-hover:brightness-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
            <div className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md">
              {category}
            </div>
            <div className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md ${getStatusStyle(status)}`}>
              {status}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-2">
        <h2 className="text-[1.3rem] font-bold leading-tight tracking-[-0.03em] text-primary">
          {title}
        </h2>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{description}</p>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FaUsers aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-gray-400">Students</p>
            <p className="mt-1 text-sm font-semibold text-primary">{students}+ enrolled learners</p>
          </div>
        </div>

        <div className="mt-6">
          {detailPath ? (
            <Link
              to={detailPath}
              className="group/button inline-flex items-center gap-3 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-primaryLight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
            >
              <span>View Program</span>
              <FaArrowRight aria-hidden="true" className="transition-transform duration-300 group-hover/button:translate-x-1" />
            </Link>
          ) : (
            <div className="inline-flex items-center rounded-lg bg-neutral-100 px-5 py-3 text-sm font-semibold text-neutral-500">
              Details Coming Soon
            </div>
          )}
        </div>
      </div>
    </motion.article>
  )
}

export default ProgramCard
