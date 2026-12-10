import { Link } from "react-router-dom"
import { FaFacebookF, FaTwitter, FaYoutube, FaEnvelope, FaPhoneAlt, FaMapMarkerAlt } from "react-icons/fa"

const Footer = () => {
  return (
    <footer className="relative mt-24 overflow-hidden bg-primary text-white">
      <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-yellow-400/10 blur-3xl" />
      <div className="container-custom relative pb-8 pt-20">
        <div className="grid grid-cols-1 gap-14 border-b border-white/10 pb-14 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-6">
              <h2 className="mb-2 font-heading text-3xl font-bold">Ihyaus Sunnah</h2>
              <p className="text-sm uppercase tracking-[0.25em] text-yellow-200">Foundation</p>
            </div>
            <p className="mb-6 leading-relaxed text-gray-300">Building a community rooted in authentic Islamic knowledge, sincerity, integrity, and service to humanity.</p>
            <p className="font-arabic text-2xl text-goldSoft" dir="rtl">عَلِّمُوا مَجَّانًا كَمَا عُلِّمْتُمْ مَجَّانًا</p>
          </div>

          <div>
            <h3 className="mb-6 font-heading text-xl font-semibold">Quick Links</h3>
            <ul className="space-y-4">
              <li><Link to="/about" className="text-gray-300 transition hover:text-yellow-400">About Us</Link></li>
              <li><Link to="/programs" className="text-gray-300 transition hover:text-yellow-400">Programs</Link></li>
              <li><Link to="/staff" className="text-gray-300 transition hover:text-yellow-400">Staff Directory</Link></li>
              <li><Link to="/organization" className="text-gray-300 transition hover:text-yellow-400">Organization</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-6 font-heading text-xl font-semibold">Educational Programs</h3>
            <ul className="space-y-4 text-gray-300">
              <li>Islamiyyah</li><li>Tahfeez</li><li>Arabic Studies</li><li>Western Education</li><li>Private Classes</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-6 font-heading text-xl font-semibold">Contact Information</h3>
            <div className="space-y-5">
              <div className="flex items-start gap-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-yellow-400"><FaMapMarkerAlt aria-hidden="true" /></div><p className="leading-relaxed text-gray-300">No. 14 Shehu Idris Street, Magume, Zaria, Kaduna State, Nigeria.</p></div>
              <div className="flex items-center gap-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-yellow-400"><FaPhoneAlt aria-hidden="true" /></div><a href="tel:+2348031234567" className="text-gray-300 transition hover:text-yellow-400">+234 803 123 4567</a></div>
              <div className="flex items-center gap-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-yellow-400"><FaEnvelope aria-hidden="true" /></div><a href="mailto:info@ihyaussunnah.org" className="text-gray-300 transition hover:text-yellow-400">info@ihyaussunnah.org</a></div>
            </div>

            <div className="mt-8">
              <p className="mb-3 text-sm text-gray-400">Social channels coming soon</p>
              <div className="flex items-center gap-4" aria-label="Social channels unavailable">
                {[{ Icon: FaFacebookF, name: "Facebook" }, { Icon: FaTwitter, name: "Twitter" }, { Icon: FaYoutube, name: "YouTube" }].map(({ Icon, name }) => (
                  <span key={name} title={`${name} channel coming soon`} aria-label={`${name} channel coming soon`} className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/50">
                    <Icon aria-hidden="true" />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-8 text-sm text-gray-400 md:flex-row">
          <p>© {new Date().getFullYear()} Ihyaus Sunnah Foundation. All rights reserved.</p>
          <div className="flex items-center gap-4"><p>Education • Sincerity • Community Service</p><span className="hidden text-white/20 md:inline">|</span><Link to="/login" className="transition hover:text-yellow-400">Admin Login</Link></div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
