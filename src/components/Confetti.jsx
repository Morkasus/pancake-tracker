import { useEffect, useState } from 'react'
import './Confetti.css'

function Confetti() {
  const [particles, setParticles] = useState([])

  useEffect(() => {
    const confettiEmojis = ['🎉', '🎊', '⭐', '✨', '🥞', '🌟', '💫']
    const newParticles = []

    for (let i = 0; i < 30; i++) {
      newParticles.push({
        id: i,
        emoji: confettiEmojis[Math.floor(Math.random() * confettiEmojis.length)],
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 2 + Math.random() * 2
      })
    }

    setParticles(newParticles)
  }, [])

  return (
    <div className="confetti-container">
      {particles.map(particle => (
        <div
          key={particle.id}
          className="confetti-particle"
          style={{
            left: `${particle.left}%`,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`
          }}
        >
          {particle.emoji}
        </div>
      ))}
    </div>
  )
}

export default Confetti
