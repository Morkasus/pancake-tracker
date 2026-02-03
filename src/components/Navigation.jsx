import { NavLink } from 'react-router-dom'
import './Navigation.css'

function Navigation() {
  return (
    <nav className="bottom-nav">
      <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <span className="nav-icon">🥞</span>
        <span className="nav-label">Kids</span>
      </NavLink>
      <NavLink to="/parent" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <span className="nav-icon">👨‍👩‍👦</span>
        <span className="nav-label">Parents</span>
      </NavLink>
    </nav>
  )
}

export default Navigation
