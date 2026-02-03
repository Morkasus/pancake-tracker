import { useState, useEffect } from 'react'
import { supabase, demoStorage } from '../lib/supabase.js'
import Calendar from '../components/Calendar.jsx'
import { 
  getNotificationPermission, 
  requestNotificationPermission,
  showNotification,
  defaultNotificationDays
} from '../lib/notifications.js'
import './ParentDashboard.css'

function ParentDashboard({ isDemoMode, onLogout, onDataChange }) {
  const [treatment, setTreatment] = useState({
    current_amount: 0.5,
    notification_time: '08:00'
  })
  const [logs, setLogs] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [notificationPermission, setNotificationPermission] = useState(getNotificationPermission())
  
  // New event form
  const [newEvent, setNewEvent] = useState({
    date: '',
    type: 'appointment',
    label: ''
  })

  const dosageOptions = [
    { value: 0.5, label: '½ pancake' },
    { value: 0.625, label: '⅝ pancake' },
    { value: 0.75, label: '¾ pancake' },
    { value: 0.875, label: '⅞ pancake' },
    { value: 1.0, label: '1 pancake' }
  ]

  const eventTypes = [
    { value: 'appointment', label: '👨‍⚕️ Doctor Appointment', icon: '👨‍⚕️', notifyDays: '7 days & 1 day before' },
    { value: 'increase', label: '📈 Dosage Increase', icon: '📈', notifyDays: '3 days & 1 day before' },
    { value: 'reminder', label: '🔔 Reminder', icon: '🔔', notifyDays: '1 day & same day' },
    { value: 'other', label: '📌 Other', icon: '📌', notifyDays: '1 day before' }
  ]

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      if (isDemoMode) {
        const treatmentData = demoStorage.getTreatment()
        setTreatment({
          current_amount: treatmentData.current_amount || 0.5,
          notification_time: treatmentData.notification_time || '08:00'
        })
        setLogs(demoStorage.getLogs())
        setEvents(demoStorage.getEvents())
        setLoading(false)
        return
      }

      const { data: { user } } = await supabase.auth.getUser()

      const { data: treatmentData } = await supabase
        .from('treatments')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (treatmentData) {
        setTreatment({
          current_amount: treatmentData.current_amount,
          notification_time: treatmentData.notification_time || '08:00'
        })
      }

      const { data: logsData } = await supabase
        .from('daily_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false })

      if (logsData) {
        setLogs(logsData)
      }

      const { data: eventsData } = await supabase
        .from('events')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: true })

      if (eventsData) {
        setEvents(eventsData)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage('')

    try {
      if (isDemoMode) {
        demoStorage.setTreatment(treatment)
        setMessage('Settings saved successfully!')
        setTimeout(() => setMessage(''), 3000)
        setSaving(false)
        return
      }

      const { data: { user } } = await supabase.auth.getUser()

      const { error } = await supabase
        .from('treatments')
        .upsert({
          user_id: user.id,
          current_amount: treatment.current_amount,
          notification_time: treatment.notification_time,
          updated_at: new Date().toISOString()
        })

      if (error) throw error

      setMessage('Settings saved successfully!')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Error saving:', error)
      setMessage('Error saving settings')
    } finally {
      setSaving(false)
    }
  }

  const handleAddEvent = async () => {
    if (!newEvent.label.trim()) {
      setMessage('Please fill in the description')
      setTimeout(() => setMessage(''), 3000)
      return
    }

    if (!newEvent.date) {
      setMessage('Please select a date')
      setTimeout(() => setMessage(''), 3000)
      return
    }

    try {
      if (isDemoMode) {
        const updatedEvents = demoStorage.addEvent(newEvent)
        setEvents(updatedEvents)
      } else {
        const { data: { user } } = await supabase.auth.getUser()
        
        const { data, error } = await supabase
          .from('events')
          .insert({
            user_id: user.id,
            date: newEvent.date,
            type: newEvent.type,
            label: newEvent.label
          })
          .select()
          .single()

        if (error) throw error
        setEvents([...events, data])
      }

      setNewEvent({ date: '', type: 'appointment', label: '' })
      setMessage('Event added!')
      setTimeout(() => setMessage(''), 2000)
    } catch (error) {
      console.error('Error adding event:', error)
      setMessage('Error adding event')
    }
  }

  const handleRemoveEvent = async (eventId) => {
    try {
      if (isDemoMode) {
        const updatedEvents = demoStorage.removeEvent(eventId)
        setEvents(updatedEvents)
      } else {
        const { error } = await supabase
          .from('events')
          .delete()
          .eq('id', eventId)

        if (error) throw error
        setEvents(events.filter(e => e.id !== eventId))
      }
    } catch (error) {
      console.error('Error removing event:', error)
    }
  }

  const handleClearProgress = async () => {
    if (!confirm('Are you sure you want to clear all progress? This will reset all completed days and stickers. This cannot be undone!')) {
      return
    }

    try {
      if (isDemoMode) {
        demoStorage.clearLogs()
        setLogs([])
      } else {
        const { data: { user } } = await supabase.auth.getUser()
        
        const { error } = await supabase
          .from('daily_logs')
          .delete()
          .eq('user_id', user.id)

        if (error) throw error
        setLogs([])
      }

      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('pancake-data-changed'))

      // Trigger refresh so kid view shows updated data
      if (onDataChange) {
        onDataChange()
      }

      setMessage('Progress cleared successfully')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Error clearing progress:', error)
      setMessage('Error clearing progress')
    }
  }

  const handleSignOut = async () => {
    if (isDemoMode) {
      onLogout()
      return
    }
    await supabase.auth.signOut()
  }

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission()
    setNotificationPermission(granted ? 'granted' : 'denied')
    
    if (granted) {
      showNotification('🥞 Notifications Enabled!', {
        body: 'You will receive reminders for pancake time and upcoming events.',
        tag: 'welcome'
      })
    }
  }

  const handleTestNotification = () => {
    showNotification('🥞 Test Notification', {
      body: 'This is how your reminders will look!',
      tag: 'test'
    })
  }

  const getUpcomingEvents = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    return events
      .map(event => {
        const eventDate = new Date(event.date)
        eventDate.setHours(0, 0, 0, 0)
        const daysUntil = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24))
        return { ...event, daysUntil }
      })
      .filter(e => e.daysUntil >= 0)
      .sort((a, b) => a.daysUntil - b.daysUntil)
  }

  const getEventIcon = (type) => {
    const eventType = eventTypes.find(t => t.value === type)
    return eventType ? eventType.icon : '📌'
  }

  const completedDays = logs.filter(l => l.completed).length
  const currentStreak = calculateStreak()

  function calculateStreak() {
    if (!logs.length) return 0

    const today = new Date().toISOString().split('T')[0]
    const completedLogs = logs.filter(l => l.completed)
    const sortedDates = completedLogs.map(l => l.date).sort().reverse()

    let streak = 0
    let checkDate = new Date(today)

    for (const logDate of sortedDates) {
      const checkDateStr = checkDate.toISOString().split('T')[0]
      if (logDate === checkDateStr) {
        streak++
        checkDate.setDate(checkDate.getDate() - 1)
      } else if (logDate < checkDateStr) {
        break
      }
    }

    return streak
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="pancake-spinner">🥞</div>
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="parent-dashboard">
      <div className="dashboard-header">
        <h1>👨‍👩‍👦 Parent Dashboard</h1>
        <button onClick={handleSignOut} className="sign-out-btn">
          Sign Out
        </button>
      </div>

      {/* Stats Section */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">🔥</span>
          <span className="stat-value">{currentStreak}</span>
          <span className="stat-label">Day Streak</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">⭐</span>
          <span className="stat-value">{completedDays}</span>
          <span className="stat-label">Total Days</span>
        </div>
      </div>

      {/* Clear Progress */}
      {completedDays > 0 && (
        <div className="clear-progress-section">
          <button 
            className="btn btn-danger"
            onClick={handleClearProgress}
          >
            🗑️ Clear All Progress
          </button>
        </div>
      )}

      {/* Upcoming Events */}
      <div className="card">
        <h2>📅 Upcoming Events</h2>
        <div className="events-list">
          {getUpcomingEvents().length > 0 ? (
            getUpcomingEvents().map((event) => (
              <div key={event.id} className={`event-item ${event.type}`}>
                <span className="event-icon">{getEventIcon(event.type)}</span>
                <div className="event-info">
                  <span className="event-label">{event.label}</span>
                  <span className="event-date">
                    {new Date(event.date).toLocaleDateString()} 
                    ({event.daysUntil === 0 ? 'Today!' : `in ${event.daysUntil} days`})
                  </span>
                </div>
                <button 
                  className="event-remove-btn"
                  onClick={() => handleRemoveEvent(event.id)}
                  title="Remove event"
                >
                  ✕
                </button>
              </div>
            ))
          ) : (
            <p className="no-events">No upcoming events. Add one below!</p>
          )}
        </div>
      </div>

      {/* Add New Event */}
      <div className="card">
        <h2>➕ Add Event</h2>
        
        <div className="form-group">
          <label htmlFor="eventDate">Date</label>
          <input
            id="eventDate"
            type="date"
            value={newEvent.date}
            onChange={(e) => setNewEvent(prev => ({ ...prev, date: e.target.value }))}
          />
        </div>

        <div className="form-group">
          <label htmlFor="eventType">Type</label>
          <select
            id="eventType"
            value={newEvent.type}
            onChange={(e) => setNewEvent(prev => ({ ...prev, type: e.target.value }))}
          >
            {eventTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="eventLabel">Description <span className="required">*</span></label>
          <input
            id="eventLabel"
            type="text"
            value={newEvent.label}
            onChange={(e) => setNewEvent(prev => ({ ...prev, label: e.target.value }))}
            placeholder="e.g., Increase to 3/4 pancake"
            required
          />
        </div>

        <button 
          onClick={handleAddEvent} 
          className="btn btn-primary btn-full"
          disabled={!newEvent.label.trim()}
        >
          Add Event
        </button>

        <div className="notification-info">
          <p className="notification-hint">
            <strong>📢 Default Notifications:</strong>
          </p>
          <ul className="notification-list">
            {eventTypes.map(type => (
              <li key={type.value}>
                {type.icon} {type.value.charAt(0).toUpperCase() + type.value.slice(1)}: {type.notifyDays}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="card">
        <h2>🔔 Notifications</h2>
        
        <div className="notification-status">
          {notificationPermission === 'granted' ? (
            <div className="status-granted">
              <span className="status-icon">✅</span>
              <span>Notifications are enabled</span>
            </div>
          ) : notificationPermission === 'denied' ? (
            <div className="status-denied">
              <span className="status-icon">🚫</span>
              <span>Notifications are blocked. Please enable them in your browser settings.</span>
            </div>
          ) : (
            <div className="status-default">
              <span className="status-icon">🔕</span>
              <span>Enable notifications to get reminders</span>
            </div>
          )}
        </div>

        {notificationPermission !== 'granted' && notificationPermission !== 'denied' && (
          <button 
            onClick={handleEnableNotifications} 
            className="btn btn-primary btn-full"
          >
            Enable Notifications
          </button>
        )}

        {notificationPermission === 'granted' && (
          <button 
            onClick={handleTestNotification} 
            className="btn btn-secondary btn-full"
          >
            Test Notification
          </button>
        )}
      </div>

      {/* Treatment Settings */}
      <div className="card">
        <h2>⚙️ Treatment Settings</h2>

        <div className="form-group">
          <label htmlFor="dosage">Current Dosage</label>
          <select
            id="dosage"
            value={treatment.current_amount}
            onChange={(e) => setTreatment(prev => ({
              ...prev,
              current_amount: parseFloat(e.target.value)
            }))}
          >
            {dosageOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="notificationTime">Daily Reminder Time</label>
          <input
            id="notificationTime"
            type="time"
            value={treatment.notification_time}
            onChange={(e) => setTreatment(prev => ({
              ...prev,
              notification_time: e.target.value
            }))}
          />
        </div>

        {message && (
          <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        <button 
          onClick={handleSave} 
          className="btn btn-primary btn-full"
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {/* Calendar */}
      <div className="card">
        <h2>📆 Treatment Calendar</h2>
        <Calendar logs={logs} events={events} />
      </div>
    </div>
  )
}

export default ParentDashboard
