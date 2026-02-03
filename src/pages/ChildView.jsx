import { useState, useEffect, useRef } from 'react'
import { supabase, demoStorage } from '../lib/supabase.js'
import Confetti from '../components/Confetti.jsx'
import StickerCollection from '../components/StickerCollection.jsx'
import ProgressDisplay from '../components/ProgressDisplay.jsx'
import './ChildView.css'

function ChildView({ isDemoMode }) {
  const [treatment, setTreatment] = useState(null)
  const [todayCompleted, setTodayCompleted] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [earnedStickers, setEarnedStickers] = useState([])
  const [streak, setStreak] = useState(0)
  const [newStickerIndex, setNewStickerIndex] = useState(null)
  const [loading, setLoading] = useState(true)
  const [holdProgress, setHoldProgress] = useState(0)
  const [isHolding, setIsHolding] = useState(false)
  const holdTimerRef = useRef(null)
  const holdStartRef = useRef(null)
  const HOLD_DURATION = 3000 // 3 seconds

  const today = new Date().toISOString().split('T')[0]

  // Load data on mount
  useEffect(() => {
    loadData()
  }, [])

  // Listen for data changes from parent dashboard
  useEffect(() => {
    const handleDataChange = () => {
      loadData()
    }
    
    window.addEventListener('pancake-data-changed', handleDataChange)
    return () => window.removeEventListener('pancake-data-changed', handleDataChange)
  }, [isDemoMode])

  const handleClearProgress = async () => {
    if (!confirm('Clear all progress? This will reset stickers and streak.')) {
      return
    }

    try {
      if (isDemoMode) {
        demoStorage.clearLogs()
      } else {
        const { data: { user } } = await supabase.auth.getUser()
        await supabase
          .from('daily_logs')
          .delete()
          .eq('user_id', user.id)
      }

      setTodayCompleted(false)
      setEarnedStickers([])
      setStreak(0)
    } catch (error) {
      console.error('Error clearing progress:', error)
    }
  }

  const loadData = async () => {
    try {
      if (isDemoMode) {
        // Load from localStorage
        const treatmentData = demoStorage.getTreatment()
        setTreatment(treatmentData)

        const logs = demoStorage.getLogs()
        const todayLog = logs.find(l => l.date === today)
        setTodayCompleted(!!todayLog?.completed)

        const completedLogs = logs.filter(l => l.completed)
        setEarnedStickers(completedLogs.map((_, index) => index + 1))
        calculateStreak(completedLogs)
        setLoading(false)
        return
      }

      const { data: { user } } = await supabase.auth.getUser()
      
      // Load treatment settings
      const { data: treatmentData } = await supabase
        .from('treatments')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (treatmentData) {
        setTreatment(treatmentData)
      }

      // Check if today is completed
      const { data: todayLog } = await supabase
        .from('daily_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', today)
        .single()

      setTodayCompleted(!!todayLog?.completed)

      // Load all completed logs for stickers and streak
      const { data: logs } = await supabase
        .from('daily_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('completed', true)
        .order('date', { ascending: false })

      if (logs) {
        setEarnedStickers(logs.map((log, index) => index + 1))
        calculateStreak(logs)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateStreak = (logs) => {
    if (!logs.length) {
      setStreak(0)
      return
    }

    let currentStreak = 0
    const sortedDates = logs.map(l => l.date).sort().reverse()
    
    const todayDate = new Date(today)
    let checkDate = new Date(todayDate)

    for (const logDate of sortedDates) {
      const logDateStr = new Date(logDate).toISOString().split('T')[0]
      const checkDateStr = checkDate.toISOString().split('T')[0]
      
      if (logDateStr === checkDateStr) {
        currentStreak++
        checkDate.setDate(checkDate.getDate() - 1)
      } else if (logDateStr < checkDateStr) {
        break
      }
    }

    setStreak(currentStreak)
  }

  const completePancake = async () => {
    // Show success UI immediately
    setTodayCompleted(true)
    setShowConfetti(true)
    setStreak(prev => prev + 1)
    
    // Show the new sticker earned
    const newStickerNum = earnedStickers.length
    setNewStickerIndex(newStickerNum)
    setEarnedStickers(prev => [...prev, prev.length + 1])

    // Hide confetti and sticker popup after 3 seconds
    setTimeout(() => {
      setShowConfetti(false)
      setNewStickerIndex(null)
    }, 3000)

    // Save to database in background
    try {
      if (isDemoMode) {
        // Save to localStorage
        demoStorage.addLog({
          date: today,
          completed: true,
          completed_at: new Date().toISOString()
        })
      } else {
        const { data: { user } } = await supabase.auth.getUser()

        const { error } = await supabase
          .from('daily_logs')
          .upsert({
            user_id: user.id,
            date: today,
            completed: true,
            completed_at: new Date().toISOString()
          })

        if (error) {
          console.error('Error saving to database:', error)
        }
      }
    } catch (error) {
      console.error('Error marking complete:', error)
    }
  }

  const handleHoldStart = (e) => {
    if (todayCompleted) return
    
    // Prevent default to avoid text selection and other issues
    if (e.cancelable) {
      e.preventDefault()
    }
    
    setIsHolding(true)
    setHoldProgress(0)
    holdStartRef.current = Date.now()
    
    // Use setInterval for more reliable timing
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current)
    }
    
    holdTimerRef.current = setInterval(() => {
      if (!holdStartRef.current) {
        clearInterval(holdTimerRef.current)
        return
      }
      
      const elapsed = Date.now() - holdStartRef.current
      const progress = Math.min((elapsed / HOLD_DURATION) * 100, 100)
      setHoldProgress(progress)
      
      if (progress >= 100) {
        // Completed holding!
        clearInterval(holdTimerRef.current)
        holdTimerRef.current = null
        holdStartRef.current = null
        setIsHolding(false)
        setHoldProgress(0)
        completePancake()
      }
    }, 50)
  }

  const handleHoldEnd = () => {
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current)
      holdTimerRef.current = null
    }
    holdStartRef.current = null
    setIsHolding(false)
    setHoldProgress(0)
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (holdTimerRef.current) {
        clearInterval(holdTimerRef.current)
      }
    }
  }, [])

  const getDosageDisplay = (amount) => {
    const dosages = {
      0.5: '½',
      0.625: '⅝',
      0.75: '¾',
      0.875: '⅞',
      1.0: '1'
    }
    return dosages[amount] || amount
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
    <div className="child-view">
      {showConfetti && <Confetti />}
      
      {/* New sticker popup */}
      {newStickerIndex !== null && (
        <div className="new-sticker-overlay">
          <div className="new-sticker-content">
            <div className="new-sticker-label">New Sticker!</div>
            <div className="new-sticker-emoji">
              {['🦁', '🐯', '🐻', '🐼', '🐨', '🐵', '🦊', '🐰', '🐱', '🐶',
                '🦄', '🌈', '⭐', '🌟', '🎈', '🎨', '🚀', '🌻', '🦋', '🐝',
                '🍎', '🍓', '🍕', '🍦', '🧁', '🎂', '🏆', '👑', '💎', '🎪'][newStickerIndex] || '⭐'}
            </div>
          </div>
        </div>
      )}
      
      <div className="child-header">
        <h1>🥞 Pancake Time!</h1>
        {treatment && (
          <p className="dosage-info">
            Today's amount: <strong>{getDosageDisplay(treatment.current_amount)} pancake</strong>
          </p>
        )}
      </div>

      <div className="pancake-button-container">
        <button
          className={`pancake-button ${todayCompleted ? 'completed' : ''} ${isHolding ? 'holding' : ''}`}
          onMouseDown={handleHoldStart}
          onMouseUp={handleHoldEnd}
          onMouseLeave={handleHoldEnd}
          onTouchStart={handleHoldStart}
          onTouchEnd={handleHoldEnd}
          onTouchCancel={handleHoldEnd}
          onContextMenu={(e) => e.preventDefault()}
          disabled={todayCompleted}
        >
          {/* Progress ring */}
          {isHolding && (
            <svg className="hold-progress-ring" viewBox="0 0 220 220">
              <circle className="progress-bg" cx="110" cy="110" r="100" />
              <circle 
                className="progress-fill" 
                cx="110" 
                cy="110" 
                r="100"
                strokeDasharray={628}
                strokeDashoffset={628 - (628 * holdProgress / 100)}
              />
            </svg>
          )}
          
          {todayCompleted ? (
            <span className="pancake-icon">✅</span>
          ) : (
            <span className="pancake-icon">🥞</span>
          )}
        </button>
        {!todayCompleted && (
          <span className="hold-hint">
            {isHolding ? 'Keep holding...' : 'Hold for 3 seconds'}
          </span>
        )}
      </div>

      <ProgressDisplay streak={streak} totalDays={earnedStickers.length} />

      <StickerCollection earnedCount={earnedStickers.length} />

      {/* Small reset button - not prominent */}
      <div className="reset-section">
        <button 
          className="reset-btn"
          onClick={handleClearProgress}
        >
          ↻ Reset
        </button>
      </div>
    </div>
  )
}

export default ChildView
