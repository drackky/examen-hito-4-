import './MenuBar.css'
import { Link } from 'react-router-dom'

const MenuBar = () => {
  return (
    <nav className="menu-bar">
      <Link to="/" className="menu-item">Inicio</Link>
      <Link to="/acerca-de" className="menu-item">ultimas </Link>
      <Link to="/servicios" className="menu-item">actualidad </Link>
      <Link to="/contactos" className="menu-item">Contactos</Link>
    </nav>
  )
}

export default MenuBar