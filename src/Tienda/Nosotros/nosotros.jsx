import { BsArrowDownShort, BsArrowUpRight, BsCake2, BsStars } from "react-icons/bs"
import { Link } from 'react-router-dom'
import './nosotros.css'

const historias = [
  {
    numero: '01',
    etiqueta: 'NUESTRA HISTORIA',
    titulo: 'Todo comienza con un antojo.',
    descripcion:
      'Sweet Spirits nace de una idea sencilla: un dulce puede alegrar el día. Inspirados en la magia de la pastelería, queremos que cada preparación se sienta especial, desde una galleta hasta una torta de celebración.',
    imagen: '/images/nosotros-historia.jpg',
    alt: 'Vitrina de una pastelería con distintos dulces'
  },
  {
    numero: '02',
    etiqueta: 'NUESTRA PASIÓN',
    titulo: 'Hecho a mano, con cariño.',
    descripcion:
      'Mezclar, hornear y decorar con paciencia. Para nosotros la pastelería es un arte en el que cada detalle importa: el sabor, la textura y esa decoración que da pena cortar.',
    imagen: '/images/nosotros-preparacion.png',
    alt: 'Manos decorando un pastel'
  },
  {
    numero: '03',
    etiqueta: 'NUESTRA VARIEDAD',
    titulo: 'Un dulce para cada persona.',
    descripcion:
      'Tortas, pasteles, galletas y más. Nos gustan los sabores clásicos y también probar combinaciones nuevas, para que siempre encuentres algo que te sorprenda.',
    imagen: '/images/nosotros-variedad.jpeg',
    alt: 'Surtido de pasteles y galletas'
  }
]

function Nosotros() {
  return (
    <main className="nosotros">

      <section className="nosotros-intro">
        <div className="nosotros-intro-top">
          <span>SWEET SPIRITS / NOSOTROS</span>
          <span>TORTAS · PASTELES · DULZURA</span>
        </div>
        <div className="nosotros-intro-content">
          <span className="nosotros-eyebrow">
            LA HISTORIA DETRÁS DEL SABOR
          </span>
          <h1>
            HORNEAMOS
            <br />
            PEQUEÑOS <em>SUEÑOS.</em>
          </h1>
          <p>
            Somos una pastelería para quienes creen que
            todo momento se disfruta más con algo dulce.
            Aquí cada receta tiene su propio encanto.
          </p>
          <a href="#nuestra-historia" className="nosotros-scroll">
            Conoce nuestra historia
            <BsArrowDownShort size={18} />
          </a>
        </div>
        <div className="nosotros-intro-bottom">
          <span>HECHO CON CARIÑO — CHILE</span>
          <BsCake2 size={30} />
        </div>
      </section>

      <section className="nosotros-video-section">
        <div className="nosotros-section-heading">
          <span className="nosotros-eyebrow">
            00 / DESDE LA COCINA
          </span>
          <h2>
            Mira la <span>magia.</span>
          </h2>
        </div>

        <div className="nosotros-video-wrapper">
          <iframe 
            width="560" 
            height="315" 
            src="https://www.youtube.com/embed/wD-g_Gyn2I4?si=jxuH-4rga7_3mmd_" 
            title="YouTube video player" 
            frameborder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
            referrerpolicy="strict-origin-when-cross-origin" 
            allowfullscreen>
          </iframe>
        </div>

        <p className="nosotros-video-caption">
          UN SABOR PARA CADA SUEÑO.
        </p>
      </section>

      <section className="nosotros-story" id="nuestra-historia">
        <div className="nosotros-story-heading">
          <span className="nosotros-eyebrow">
            DETRÁS DEL MOSTRADOR
          </span>
          <h2>
            Nuestra receta<span>.</span>
          </h2>
          <p>
            Tres ingredientes que definen nuestra manera
            de hacer pastelería.
          </p>
        </div>

        <div className="nosotros-story-list">
          {historias.map((historia, index) => (
            <article
              className={`nosotros-story-card ${index % 2 !== 0 ? 'reverse' : ''}`}
              key={historia.numero}
            >
              <div className="nosotros-story-text">
                <span className="nosotros-story-number">
                  {historia.numero} / {historia.etiqueta}
                </span>

                <h3>{historia.titulo}</h3>

                <p>{historia.descripcion}</p>

                <div className="nosotros-story-decoration">
                  <BsCake2 size={23} />
                  <span>SWEET SPIRITS</span>
                </div>
              </div>

              <div className="nosotros-story-image">
                <img src={historia.imagen} alt={historia.alt} loading="lazy" />

                <span className="nosotros-image-number">
                  RECETA {historia.numero}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="nosotros-final">
        <div className="nosotros-final-top">
          <BsStars size={25} />
          <span>NUESTRA FILOSOFÍA</span>
        </div>

        <h2>
          LA VIDA ES MEJOR
          <br />
          CON ALGO <span>DULCE.</span>
        </h2>

        <p>
          Descubre el próximo favorito de tu mesa.
        </p>

        <Link to="/producto" className="nosotros-final-button">
          Explorar la tienda
          <BsArrowUpRight size={19} />
        </Link>
      </section>
    </main>
  )
}

export default Nosotros