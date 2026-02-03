import './ProgressDisplay.css'

function ProgressDisplay({ streak, totalDays }) {
  const progress = Math.min((totalDays / 30) * 100, 100)

  return (
    <div className="progress-section">
      <div className="streak-badge">
        <span className="streak-icon">🔥</span>
        <span className="streak-count">{streak}</span>
        <span className="streak-label">Day Streak!</span>
      </div>

      <div className="progress-container">
        <div className="progress-header">
          <span>Progress to 30 days</span>
          <span>{totalDays}/30</span>
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${progress}%` }}
          >
            {progress >= 10 && <span className="progress-emoji">🥞</span>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProgressDisplay
