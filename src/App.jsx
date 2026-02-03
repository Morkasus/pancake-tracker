import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import ChildView from './pages/ChildView.jsx'
import ParentDashboard from './pages/ParentDashboard.jsx'
import Login from './pages/Login.jsx'
import Navigation from './components/Navigation.jsx'
import { supabase, isSupabaseConfigured, demoStorage } from './lib/supabase.js'
import { 
  requestNotificationPermission, 
  checkAndNotifyEvents, 
  showEventReminder,
  wasNotificationShown,
  markNotificationShown
} from './lib/notifications.js'

function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isDemoMode, setIsDemoMode] = useState(!isSupabaseConfigured)
  const [refreshKey, setRefreshKey] = useState(0)
  const location = useLocation()

  useEffect(() => {
    if (isDemoMode) {
      // Check for demo user in localStorage
      const demoUser = demoStorage.getUser()
      setSession(demoUser ? { user: demoUser } : null)
      setLoading(false)
      return
    }

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [isDemoMode])

  // Request notification permission and check for event notifications
  useEffect(() => {
    if (!session) return

    const initNotifications = async () => {
      await requestNotificationPermission()
      checkEventNotifications()
    }

    initNotifications()

    // Check notifications every hour
    const interval = setInterval(checkEventNotifications, 60 * 60 * 1000)
    return () => clearInterval(interval)
  }, [session, isDemoMode])

  const checkEventNotifications = () => {
    let events = []
    
    if (isDemoMode) {
      events = demoStorage.getEvents()
    }
    // For Supabase mode, events are loaded in ParentDashboard
    // We'll trigger notifications from there

    const pendingNotifications = checkAndNotifyEvents(events)
    
    pendingNotifications.forEach(({ event, daysUntil }) => {
      const notificationId = `${event.id}-${daysUntil}`
      
      if (!wasNotificationShown(notificationId)) {
        showEventReminder(event, daysUntil)
        markNotificationShown(notificationId)
      }
    })
  }

  const handleDemoLogin = (email) => {
    const demoUser = { id: 'demo-user', email }
    demoStorage.setUser(demoUser)
    setSession({ user: demoUser })
  }

  const handleDemoLogout = () => {
    demoStorage.clearUser()
    setSession(null)
  }

  // Function to trigger refresh of components (e.g., after clearing progress)
  const triggerRefresh = () => {
    setRefreshKey(prev => prev + 1)
  }

  // Increment refresh key when navigating to force data reload
  useEffect(() => {
    setRefreshKey(prev => prev + 1)
  }, [location.pathname])

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="pancake-spinner">🥞</div>
        <p>Loading...</p>
      </div>
    )
  }

  if (!session) {
    return <Login isDemoMode={isDemoMode} onDemoLogin={handleDemoLogin} />
  }

  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<ChildView key={refreshKey} isDemoMode={isDemoMode} />} />
        <Route path="/parent" element={<ParentDashboard key={refreshKey} isDemoMode={isDemoMode} onLogout={handleDemoLogout} onDataChange={triggerRefresh} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Navigation />
    </div>
  )
}

export default App
