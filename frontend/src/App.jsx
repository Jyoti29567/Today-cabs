import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import './App.css'
import { AuthProvider } from './context/AuthContext'
import { CmsProvider } from './context/CmsContext'
import { useCms } from './context/useCms'
import Header from './components/Header'
import Footer from './components/Footer'
import EnquiryModal from './components/EnquiryModal'
import AuthModal from './components/AuthModal'
import HomePage from './pages/HomePage'
import DestinationListPage from './pages/DestinationListPage'
import DestinationPage from './pages/DestinationPage'
import PackageListPage from './pages/PackageListPage'
import ActivitiesPage from './pages/ActivitiesPage'
import ActivityDetailPage from './pages/ActivityDetailPage'
import PackageDetailPage from './pages/PackageDetailPage'
import SearchPage from './pages/SearchPage'
import CheckoutPage from './pages/CheckoutPage'
import GenericPage from './pages/GenericPage'
import AccountPage from './pages/AccountPage'
import { BlogListPage, BlogDetailPage } from './pages/BlogPage'
import AdminDashboard from './pages/AdminDashboard'
import AdminLogin from './pages/AdminLogin'
import Icon from './components/Icon'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function App() {
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('todaycabs-wishlist') || '[]'))
  const [enquiry, setEnquiry] = useState(null)
  const [authModal, setAuthModal] = useState(null)

  useEffect(() => {
    localStorage.setItem('todaycabs-wishlist', JSON.stringify(wishlist))
  }, [wishlist])

  const toggleWishlist = slug =>
    setWishlist(current => (current.includes(slug) ? current.filter(item => item !== slug) : [...current, slug]))
  const openEnquiry = (title = 'Plan my India trip') => setEnquiry({ title, mode: 'enquiry' })
  const openCallback = () => setEnquiry({ title: 'Talk to an India travel expert', mode: 'callback' })
  const openAuth = (tab = 'login') => setAuthModal({ tab })

  return (
    <AuthProvider>
      <CmsProvider>
        <BrowserRouter>
        <ScrollToTop />
        <AppContent
          wishlist={wishlist}
          toggleWishlist={toggleWishlist}
          openEnquiry={openEnquiry}
          openCallback={openCallback}
          enquiry={enquiry}
          setEnquiry={setEnquiry}
          authModal={authModal}
          setAuthModal={setAuthModal}
          openAuth={openAuth}
        />
        </BrowserRouter>
      </CmsProvider>
    </AuthProvider>
  )
}

function AppContent({
  wishlist,
  toggleWishlist,
  openEnquiry,
  openCallback,
  enquiry,
  setEnquiry,
  authModal,
  setAuthModal,
  openAuth,
}) {
  const location = useLocation()
  const { settings } = useCms()
  const isAdmin = location.pathname.startsWith('/admin')
  const context = { wishlist, toggleWishlist, openEnquiry }
  const [showBackToTop, setShowBackToTop] = useState(false)
  const supportEmail = settings.footer_email || 'info@todaycabs.com'
  const whatsappNumber = (settings.whatsapp_number || '919286615147').replace(/\D/g, '')
  const siteName = settings.site_name || 'TodayCabs'

  useEffect(() => {
    const updateVisibility = () => setShowBackToTop(window.scrollY > 420)
    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    return () => window.removeEventListener('scroll', updateVisibility)
  }, [])

  return (
    <div className={isAdmin ? 'app-root is-admin' : 'app-root site'}>
      {!isAdmin && <Header openCallback={openCallback} openAuth={openAuth} wishlistCount={wishlist.length} />}
      <Routes>
        <Route path="/" element={<HomePage {...context} openCallback={openCallback} />} />
        <Route path="/destinations" element={<DestinationListPage />} />
        <Route path="/destinations/:region" element={<DestinationListPage />} />
        <Route path="/destination/:slug" element={<DestinationPage {...context} />} />
        <Route path="/packages" element={<PackageListPage {...context} />} />
        <Route path="/packages/:slug" element={<PackageDetailPage openEnquiry={openEnquiry} wishlist={wishlist} toggleWishlist={toggleWishlist} />} />
        <Route path="/india-tour-packages" element={<PackageListPage {...context} />} />
        <Route path="/activities" element={<ActivitiesPage openEnquiry={openEnquiry} />} />
        <Route path="/activities/:slug" element={<ActivityDetailPage openEnquiry={openEnquiry} />} />
        <Route path="/adventure-tours" element={<ActivitiesPage openEnquiry={openEnquiry} />} />
        <Route path="/group-tours" element={<PackageListPage {...context} />} />
        <Route path="/honeymoon-packages" element={<PackageListPage {...context} />} />
        <Route path="/weekend-getaways" element={<PackageListPage {...context} />} />
        <Route path="/family-holidays" element={<PackageListPage {...context} />} />
        <Route path="/deals" element={<PackageListPage {...context} />} />
        <Route path="/category/:slug" element={<PackageListPage {...context} />} />
        <Route path="/search" element={<SearchPage {...context} />} />
        <Route path="/checkout/:slug" element={<CheckoutPage openAuth={openAuth} />} />
        <Route path="/checkout/activity/:slug" element={<CheckoutPage openAuth={openAuth} />} />
        <Route path="/booking-confirmation/:id" element={<AccountPage />} />
        <Route path="/wishlist" element={<PackageListPage {...context} />} />
        <Route path="/login" element={<AccountPage />} />
        <Route path="/register" element={<AccountPage />} />
        <Route path="/my-account" element={<AccountPage />} />
        <Route path="/my-bookings" element={<AccountPage />} />
        <Route path="/blog" element={<BlogListPage />} />
        <Route path="/blog/:slug" element={<BlogDetailPage />} />
        <Route path="/travel-guides" element={<BlogListPage />} />
        <Route path="/mice" element={<GenericPage openEnquiry={openEnquiry} />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="*" element={<GenericPage openEnquiry={openEnquiry} />} />
      </Routes>
      {!isAdmin && <Footer />}
      {enquiry && (
        <EnquiryModal open={true} title={enquiry.title} mode={enquiry.mode} onClose={() => setEnquiry(null)} />
      )}
      {authModal && (
        <AuthModal open={true} initialTab={authModal.tab} onClose={() => setAuthModal(null)} />
      )}
      {!isAdmin && (
        <div className="site-floating-actions" aria-label="Quick support actions">
          <a
            className="floating-action floating-message"
            href={`mailto:${supportEmail}`}
            aria-label={`Email ${siteName}`}
            title="Email support"
          >
            <Icon name="message" size={20} />
          </a>
          <a
            className="floating-action floating-whatsapp"
            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello ${siteName}`)}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            title="WhatsApp support"
          >
            <Icon name="whatsapp" size={21} />
          </a>
          {showBackToTop && (
            <button
              type="button"
              className="floating-action floating-top"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              title="Back to top"
            >
              <Icon name="up" size={21} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default App
