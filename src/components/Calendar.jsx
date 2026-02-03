import { useState } from 'react'
import './Calendar.css'

function Calendar({ logs, events = [] }) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    return { daysInMonth, startingDayOfWeek, year, month }
  }

  const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentMonth)

  const isCompleted = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return logs.some(log => log.date === dateStr && log.completed)
  }

  const getEventsForDay = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return events.filter(event => event.date === dateStr)
  }

  const isToday = (day) => {
    const today = new Date()
    return today.getDate() === day && 
           today.getMonth() === month && 
           today.getFullYear() === year
  }

  const prevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1))
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const getEventIcon = (type) => {
    const icons = {
      appointment: '👨‍⚕️',
      increase: '📈',
      reminder: '🔔',
      other: '📌'
    }
    return icons[type] || '📌'
  }

  const days = []
  
  // Empty cells for days before the first of the month
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>)
  }

  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const completed = isCompleted(day)
    const today = isToday(day)
    const dayEvents = getEventsForDay(day)
    const hasEvents = dayEvents.length > 0
    
    days.push(
      <div 
        key={day} 
        className={`calendar-day ${completed ? 'completed' : ''} ${today ? 'today' : ''} ${hasEvents ? 'has-events' : ''}`}
        title={dayEvents.map(e => e.label).join(', ')}
      >
        <span className="day-number">{day}</span>
        {completed && <span className="day-check">✓</span>}
        {hasEvents && (
          <div className="day-events">
            {dayEvents.slice(0, 2).map((event, idx) => (
              <span key={idx} className="day-event-icon">{getEventIcon(event.type)}</span>
            ))}
            {dayEvents.length > 2 && <span className="day-event-more">+{dayEvents.length - 2}</span>}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button onClick={prevMonth} className="calendar-nav">‹</button>
        <span className="calendar-title">{monthNames[month]} {year}</span>
        <button onClick={nextMonth} className="calendar-nav">›</button>
      </div>

      <div className="calendar-legend">
        <span className="legend-item"><span className="legend-dot completed"></span> Completed</span>
        <span className="legend-item"><span className="legend-dot event"></span> Event</span>
      </div>

      <div className="calendar-weekdays">
        {dayNames.map(day => (
          <div key={day} className="weekday">{day}</div>
        ))}
      </div>

      <div className="calendar-grid">
        {days}
      </div>
    </div>
  )
}

export default Calendar
