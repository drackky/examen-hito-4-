import './Inicio.css'
import { useState, useEffect } from 'react'


// Componente Card individual
const CardNoticia = ({ noticia }) => {
  return (
    <div className="card-noticia">
      <div className="card-imagen-container">
        <div className="card-imagen-placeholder">
          📰
        </div>
      </div>
      <div className="card-contenido">
        <h3 className="card-titulo">{noticia.titulo}</h3>
        <p className="card-categoria">{noticia.categoria || 'General'}</p>
        <p className="card-detalle">
          {noticia.contenido && noticia.contenido.length > 150 
            ? `${noticia.contenido.substring(0, 150)}...` 
            : noticia.contenido
          }
        </p>
        <button className="card-boton">Leer más</button>
      </div>
    </div>
  )
}

// Componente principal Inicio
const Inicio = () => {
  const [noticias, setNoticias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  // Función para obtener noticias desde la API
  const obtenerNoticias = async () => {
    try {
      setCargando(true)
      const respuesta = await fetch('http://localhost:3000/api/noticias')
      
      if (!respuesta.ok) {
        throw new Error('Error al obtener las noticias')
      }
      
      const datos = await respuesta.json()
      setNoticias(datos)
    } catch (err) {
      setError(err.message)
      console.error('Error fetching noticias:', err)
    } finally {
      setCargando(false)
    }
  }

  // Cargar noticias cuando el componente se monte
  useEffect(() => {
    obtenerNoticias()
  }, [])

  // Función para recargar noticias
  const recargarNoticias = () => {
    obtenerNoticias()
  }

  if (cargando) {
    return (
      <div className="inicio-container" id="inicio">
        <div className="cargando">
          <div className="spinner"></div>
          <p>Cargando noticias...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="inicio-container" id="inicio">
        <div className="error-container">
          <h2>Error al cargar las noticias</h2>
          <p>{error}</p>
          <button onClick={recargarNoticias} className="boton-reintentar">
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="inicio-container" id="inicio">
      <div className="inicio-header">
        <h2>Bienvenidos a Noticias Bolivia</h2>
        <p>Tu fuente confiable de noticias actualizadas del país</p>
        <button onClick={recargarNoticias} className="boton-actualizar">
          Actualizar Noticias
        </button>
      </div>
      
      {noticias.length === 0 ? (
        <div className="sin-noticias">
          <h3>No hay noticias disponibles</h3>
          <p>Pronto publicaremos nuevas noticias.</p>
        </div>
      ) : (
        <div className="noticias-grid">
          {noticias.map(noticia => (
            <CardNoticia key={noticia.id} noticia={noticia} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Inicio