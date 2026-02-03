import { createClient } from '@supabase/supabase-js'

// These will be replaced with your actual Supabase project credentials
// Get these from: https://supabase.com/dashboard/project/_/settings/api
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Check if Supabase is configured
export const isSupabaseConfigured = supabaseUrl && supabaseAnonKey && 
  supabaseUrl !== 'YOUR_SUPABASE_URL' && 
  supabaseUrl.startsWith('http')

// Create a mock client for demo mode or real client if configured
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

// Demo mode storage using localStorage
export const demoStorage = {
  getUser: () => {
    const user = localStorage.getItem('demo_user')
    return user ? JSON.parse(user) : null
  },
  setUser: (user) => {
    localStorage.setItem('demo_user', JSON.stringify(user))
  },
  clearUser: () => {
    localStorage.removeItem('demo_user')
  },
  getTreatment: () => {
    const treatment = localStorage.getItem('demo_treatment')
    return treatment ? JSON.parse(treatment) : {
      current_amount: 0.5,
      next_increase_date: '',
      next_appointment_date: '',
      notification_time: '08:00'
    }
  },
  setTreatment: (treatment) => {
    localStorage.setItem('demo_treatment', JSON.stringify(treatment))
  },
  getLogs: () => {
    const logs = localStorage.getItem('demo_logs')
    return logs ? JSON.parse(logs) : []
  },
  addLog: (log) => {
    const logs = demoStorage.getLogs()
    const existingIndex = logs.findIndex(l => l.date === log.date)
    if (existingIndex >= 0) {
      logs[existingIndex] = log
    } else {
      logs.push(log)
    }
    localStorage.setItem('demo_logs', JSON.stringify(logs))
    return logs
  },
  getEvents: () => {
    const events = localStorage.getItem('demo_events')
    return events ? JSON.parse(events) : []
  },
  setEvents: (events) => {
    localStorage.setItem('demo_events', JSON.stringify(events))
  },
  addEvent: (event) => {
    const events = demoStorage.getEvents()
    events.push({ ...event, id: Date.now().toString() })
    localStorage.setItem('demo_events', JSON.stringify(events))
    return events
  },
  removeEvent: (eventId) => {
    const events = demoStorage.getEvents().filter(e => e.id !== eventId)
    localStorage.setItem('demo_events', JSON.stringify(events))
    return events  },
  clearLogs: () => {
    localStorage.setItem('pancake_logs', JSON.stringify([]))  }
}
