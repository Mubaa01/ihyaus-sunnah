import { useEffect, useRef, useState } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { FiMenu, FiX } from "react-icons/fi"

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const mobileNavigationRef = useRef(null)
  const location = useLocation()

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Staff", path: "/staff" },
    { name: "Programs", path: "/programs" },
    { name: "Research", path: "/research" },
    { name: "Media Library", path: "/media-library" },
  ]

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!isOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false)
        menuButtonRef.current?.focus()
        return
      }

      if (event.key !== "Tab") return

      const focusableElements = mobileNavigationRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      if (!focusableElements?.length) return

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  const closeMenu = () => {
    setIsOpen(false)
    menuButtonRef.current?.focus()
  }

  return (
    <>
      <header
        className={`fixed left-0 top-0 z-50 w-full transition-all duration-500 ${
          scrolled ? "bg-white/90 py-2 shadow-navbar backdrop-blur-xl" : "bg-primary py-3"
        }`}
      >
        <div className="px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center justify-between">
            <Link to="/" className="group flex items-center gap-3">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg shadow-md transition duration-300 group-hover:scale-105 md:h-12 md:w-12">
                  <img className="h-10 w-10 object-contain md:h-12 md:w-12" src="/ihyau.svg" alt="Ihyaus Sunnah Foundation home" />
                </div>
                <div className="absolute inset-0 bg-gold/30 opacity-0 blur-2xl transition group-hover:opacity-100" />
              </div>
              <div>
                <span className={`whitespace-nowrap font-heading text-lg font-bold leading-tight transition md:text-xl ${scrolled ? "text-primary" : "text-white"}`}>
                  Ihyaus Sunnah
                </span>
                <p className={`whitespace-nowrap text-[9px] uppercase tracking-[0.24em] leading-tight transition md:text-[10px] ${scrolled ? "text-gold" : "text-goldSoft"}`}>
                  Foundation
                </p>
              </div>
            </Link>

            <nav aria-label="Primary navigation" className="hidden items-center gap-4 lg:flex xl:gap-6">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === "/"}
                  className={({ isActive }) => `relative whitespace-nowrap text-sm font-medium tracking-wide transition duration-300 ${isActive ? "text-gold" : scrolled ? "text-gray-700 hover:text-primary" : "text-white hover:text-goldSoft"}`}
                >
                  {({ isActive }) => (
                    <span className="relative block group">
                      {link.name}
                      <span className={`absolute -bottom-2 left-0 h-[2px] bg-gold transition-all duration-300 ${isActive ? "w-full" : "w-0 group-hover:w-full"}`} />
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsOpen((open) => !open)}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg transition lg:hidden ${scrolled ? "text-primary" : "text-white"}`}
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
            >
              {isOpen ? <FiX size={26} aria-hidden="true" /> : <FiMenu size={26} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-navigation"
        ref={mobileNavigationRef}
        className={`fixed inset-0 z-40 lg:hidden ${isOpen ? "visible opacity-100" : "invisible opacity-0"} transition-opacity duration-300`}
        aria-hidden={!isOpen}
      >
        <button type="button" aria-label="Close navigation menu" className="absolute inset-0 h-full w-full cursor-default bg-black/60 backdrop-blur-sm" onClick={closeMenu} />
        <aside
          aria-label="Mobile navigation"
          className={`absolute right-0 top-0 h-full w-[85%] max-w-sm bg-white shadow-2xl transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="flex h-full flex-col p-8">
            <div className="mb-10 flex items-center justify-between">
              <div>
                <h2 className="font-heading text-2xl font-bold text-primary">Ihyaus Sunnah</h2>
                <p className="text-xs uppercase tracking-[0.25em] text-gold">Foundation</p>
              </div>
              <button ref={closeButtonRef} type="button" onClick={closeMenu} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-primary" aria-label="Close navigation menu">
                <FiX size={28} aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation links" className="flex flex-col gap-6">
              {navLinks.map((link) => (
                <NavLink key={link.path} to={link.path} end={link.path === "/"} onClick={closeMenu} className={({ isActive }) => `text-lg font-medium transition duration-300 ${isActive ? "text-gold" : "text-gray-700 hover:text-primary"}`}>
                  {link.name}
                </NavLink>
              ))}
            </nav>

            <div className="mt-auto border-t border-gray-200 pt-8 text-center">
              <p className="font-arabic text-xl text-primary" dir="rtl">
                عَلِّمُوا مَجَّانًا كَمَا عُلِّمْتُمْ مَجَّانًا
              </p>
            </div>
          </div>
        </aside>
      </div>

      <div className="h-[80px] sm:h-[88px]" aria-hidden="true" />
    </>
  )
}

export default Navbar
