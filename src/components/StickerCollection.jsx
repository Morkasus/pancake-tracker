import { useState, useEffect } from 'react'
import './StickerCollection.css'

// 120 fun stickers for kids to collect
const STICKERS = [
  // Animals
  '🦁', '🐯', '🐻', '🐼', '🐨', '🐵', '🦊', '🐰', '🐱', '🐶',
  '🐸', '🐧', '🦉', '🦚', '🦜', '🐠', '🦈', '🐙', '🦋', '🐝',
  // Magic & Space
  '🦄', '🐉', '🚀', '🛸', '⭐', '🌟', '🌈', '🌙', '☀️', '🪐',
  // Food & Treats
  '🍎', '🍓', '🍕', '🍦', '🧁', '🎂', '🍩', '🍿', '🌮', '🧇',
  // Fun & Activities
  '🎈', '🎨', '🎪', '🎠', '🎡', '🎢', '🎯', '🎲', '🎮', '🪄',
  // Awards & Gems
  '🏆', '👑', '💎', '🥇', '🎖️', '🌻', '🌺', '🍀', '🔮', '🪅',
  // More Animals
  '🐘', '🦒', '🦓', '🐪', '🦏', '🦛', '🐊', '🦘', '🐿️', '🦔',
  // Ocean & Sea
  '🐬', '🐳', '🦞', '🦀', '🐡', '🦑', '🪸', '🐚', '🪼', '🦭',
  // Sports & Games
  '⚽', '🏀', '🎾', '🏈', '🎱', '🏓', '🥊', '🛹', '🏄', '🤸',
  // Nature & Plants
  '🌵', '🌴', '🍄', '🌸', '🌷', '🍁', '🌊', '🏔️', '🌋', '🌿',
  // Transport & Adventure
  '🚂', '🚁', '🏎️', '⛵', '🚒', '🚜', '🪂', '🏕️', '🗺️', '⚓',
  // Music & Arts
  '🎸', '🎺', '🥁', '🎻', '🎤', '🎵', '🎷', '🪗', '🎹', '🎙️'
]

function StickerCollection({ earnedCount, newStickerIndex }) {
  const [expandedSticker, setExpandedSticker] = useState(null)

  // Auto-show the new sticker when earned
  useEffect(() => {
    if (newStickerIndex !== null && newStickerIndex < STICKERS.length) {
      setExpandedSticker(newStickerIndex)
    }
  }, [newStickerIndex])

  const handleStickerClick = (index) => {
    if (index >= earnedCount) return // Can't click locked stickers
    
    setExpandedSticker(index)
    
    // Auto-close after 2 seconds
    setTimeout(() => {
      setExpandedSticker(null)
    }, 2000)
  }

  return (
    <div className="sticker-section">
      <h2>🏆 My Stickers ({earnedCount}/{STICKERS.length})</h2>
      <div className="sticker-grid">
        {STICKERS.map((sticker, index) => (
          <div 
            key={index} 
            className={`sticker ${index < earnedCount ? 'earned' : 'locked'}`}
            onClick={() => handleStickerClick(index)}
          >
            {index < earnedCount ? sticker : '❓'}
          </div>
        ))}
      </div>

      {/* Expanded sticker overlay */}
      {expandedSticker !== null && (
        <div 
          className="sticker-overlay"
          onClick={() => setExpandedSticker(null)}
        >
          <div className="sticker-expanded">
            {STICKERS[expandedSticker]}
          </div>
        </div>
      )}
    </div>
  )
}

export default StickerCollection
