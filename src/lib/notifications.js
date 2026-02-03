// Notification helper for browser notifications

// Default notification settings per event type (days before)
export const defaultNotificationDays = {
  appointment: [7, 1],      // 7 days and 1 day before
  increase: [3, 1],         // 3 days and 1 day before
  reminder: [1, 0],         // 1 day and same day
  other: [1],               // 1 day before
  daily_pancake: true       // Daily reminder enabled
}

// Check if notifications are supported
export const isNotificationSupported = () => {
  return 'Notification' in window
}

// Request notification permission
export const requestNotificationPermission = async () => {
  if (!isNotificationSupported()) {
    console.log('Notifications not supported')
    return false
  }

  if (Notification.permission === 'granted') {
    return true
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  }

  return false
}

// Get notification permission status
export const getNotificationPermission = () => {
  if (!isNotificationSupported()) return 'unsupported'
  return Notification.permission
}

// Show a notification
export const showNotification = (title, options = {}) => {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    console.log('Cannot show notification:', title)
    return null
  }

  const defaultOptions = {
    icon: '/pancake.svg',
    badge: '/pancake.svg',
    vibrate: [200, 100, 200],
    requireInteraction: false,
    ...options
  }

  try {
    const notification = new Notification(title, defaultOptions)
    
    notification.onclick = () => {
      window.focus()
      notification.close()
    }

    return notification
  } catch (error) {
    console.error('Error showing notification:', error)
    return null
  }
}

// Check events and show notifications for today
export const checkAndNotifyEvents = (events, notificationSettings = defaultNotificationDays) => {
  if (Notification.permission !== 'granted') return []

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const notifications = []

  events.forEach(event => {
    const eventDate = new Date(event.date)
    eventDate.setHours(0, 0, 0, 0)
    
    const daysUntil = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24))
    const notifyDays = notificationSettings[event.type] || [1]

    if (notifyDays.includes(daysUntil)) {
      let message = ''
      if (daysUntil === 0) {
        message = `Today: ${event.label}`
      } else if (daysUntil === 1) {
        message = `Tomorrow: ${event.label}`
      } else {
        message = `In ${daysUntil} days: ${event.label}`
      }

      notifications.push({
        event,
        daysUntil,
        message
      })
    }
  })

  return notifications
}

// Show daily pancake reminder
export const showDailyPancakeReminder = (dosageAmount) => {
  const dosageLabels = {
    0.5: '½',
    0.625: '⅝',
    0.75: '¾',
    0.875: '⅞',
    1.0: '1'
  }

  showNotification('🥞 Pancake Time!', {
    body: `Time for today's ${dosageLabels[dosageAmount] || dosageAmount} pancake!`,
    tag: 'daily-pancake',
    requireInteraction: true
  })
}

// Show event reminder
export const showEventReminder = (event, daysUntil) => {
  const icons = {
    appointment: '👨‍⚕️',
    increase: '📈',
    reminder: '🔔',
    other: '📌'
  }

  let timeText = ''
  if (daysUntil === 0) {
    timeText = 'Today'
  } else if (daysUntil === 1) {
    timeText = 'Tomorrow'
  } else {
    timeText = `In ${daysUntil} days`
  }

  showNotification(`${icons[event.type] || '📌'} ${timeText}`, {
    body: event.label,
    tag: `event-${event.id}`,
    requireInteraction: daysUntil === 0
  })
}

// Get stored notification state (which notifications were already shown today)
export const getShownNotifications = () => {
  const stored = localStorage.getItem('shown_notifications')
  if (!stored) return { date: '', ids: [] }
  
  const data = JSON.parse(stored)
  const today = new Date().toISOString().split('T')[0]
  
  // Reset if it's a new day
  if (data.date !== today) {
    return { date: today, ids: [] }
  }
  
  return data
}

// Mark notification as shown
export const markNotificationShown = (notificationId) => {
  const shown = getShownNotifications()
  const today = new Date().toISOString().split('T')[0]
  
  const updated = {
    date: today,
    ids: [...shown.ids, notificationId]
  }
  
  localStorage.setItem('shown_notifications', JSON.stringify(updated))
}

// Check if notification was already shown today
export const wasNotificationShown = (notificationId) => {
  const shown = getShownNotifications()
  return shown.ids.includes(notificationId)
}
