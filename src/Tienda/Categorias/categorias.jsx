import { useEffect, useState, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import { CarritoContext } from '../Carrito/Carrito';
import '../Productos/productos.css';

const formatoPrecio = (precio) =>
  Number(precio ?? 0).toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  });

export default function CategoriasTienda() {
  const { id } = useParams();
  const [productos, setProductos] = useState([]);
  const [nombreCategoria, setNombreCategoria] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null);
  const { agregarProducto } = useContext(CarritoContext);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelado = false;

    const cargar = async () => {
      setCargando(true);
      setError(null);

      try {
        const [resProductos, resCategorias] = await Promise.all([
          fetch('/api/v1/productos'),
          fetch('/api/v1/categorias')
        ]);

        if (!resProductos.ok) throw new Error('No se pudieron cargar los productos');

        const dataProductos = await resProductos.json();
        const dataCategorias = resCategorias.ok ? await resCategorias.json() : [];

        if (cancelado) return;

        const lista = Array.isArray(dataProductos) ? dataProductos : [];
        const categorias = Array.isArray(dataCategorias) ? dataCategorias : [];

        const filtrados = id
          ? lista.filter((p) => String(p.codigoCategoria) === String(id))
          : lista;

        const categoria = categorias.find((c) => String(c.codigo) === String(id));

        setProductos(filtrados);
        setNombreCategoria(categoria?.nombre || (id ? `${id}` : 'Todos los productos'));
      } catch (err) {
        if (!cancelado) setError(err.message || 'Error al conectar con el servidor');
      } finally {
        if (!cancelado) setCargando(false);
      }
    };

    cargar();
    return () => {
      cancelado = true;
    };
  }, [id]);

  const agregarClick = (prod) => {
    if (!prod.stock || prod.stock <= 0) {
      setModal({ tipo: 'sin-stock', producto: prod });
      return;
    }

    agregarProducto({
      id: prod.codigo,
      nombre: prod.nombre,
      precio: prod.precioFinal,
      imagen: prod.imagenUrl,
      stock: prod.stock
    });
    setModal({ tipo: 'agregado', producto: prod });
  };

  const cerrarModal = () => setModal(null);

  if (cargando) {
    return <div className="text-center p-5">Cargando productos...</div>;
  }

  if (error) {
    return <div className="text-center p-5">{error}</div>;
  }

  if (productos.length === 0) {
    return (
      <div className="text-center p-5">
        <p>No hay productos disponibles en esta categoría.</p>
        <Link to="/home">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <main className="container my-5 catalogo">
      <div className="cartel mb-4 text-center">
        <h1 className="h2 m-0">{nombreCategoria}</h1>
      </div>

      <div className="row g-4">
        {productos.map((prod) => (
          <div className="col-12 col-md-4" key={prod.codigo}>
            <article className="card h-100 shadow-sm p-3">
              <div className="card-body p-0">
                <Link to={`/producto/${prod.codigo}`} className="card-link text-decoration-none">
                  <div
                    className="img-box position-relative overflow-hidden mb-3"
                  >
                    <img
                      src={prod.imagenUrl}
                      alt={`Portada de ${prod.nombre}`}
                      className="img-fluid w-100"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="h5 card-title mb-1">{prod.nombre}</h3>
                  <p className="card-text small mb-2">{prod.descripcion}</p>
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    {prod.enOferta === true && prod.porcOferta > 0 ? (
                      <span>
                        <span className="precio-antiguo d-inline me-2">
                          {formatoPrecio(prod.precio)}
                        </span>
                        <strong className="precio-oferta">{formatoPrecio(prod.precioFinal)}</strong>
                      </span>
                    ) : (
                      <strong className="precio">{formatoPrecio(prod.precio)}</strong>
                    )}
                  </div>
                </Link>
              </div>

              <button
                type="button"
                className="btn btn-agregar-catalogo mt-3"
                onClick={() => agregarClick(prod)}
              >
                Agregar al carrito
              </button>
            </article>
          </div>
        ))}
      </div>

      {/* Modal: producto agregado / sin stock */}
      <Modal show={!!modal} onHide={cerrarModal} centered dialogClassName="modal-producto">
        {modal?.tipo === 'sin-stock' ? (
          <>
            <Modal.Header closeButton>
              <Modal.Title>Sin stock</Modal.Title>
            </Modal.Header>
            <Modal.Body className="d-flex align-items-center gap-3">
              <img
                src={modal.producto.imagenUrl}
                alt={modal.producto.nombre}
                style={{ width: '70px', height: '70px', objectFit: 'contain' }}
              />
              <div>
                <p className="fw-semibold mb-1">{modal.producto.nombre}</p>
                <p className="mb-0">Este producto no tiene stock disponible.</p>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="link" className="btn-ir" onClick={cerrarModal}>
                Entendido
              </Button>
            </Modal.Footer>
          </>
        ) : modal?.tipo === 'agregado' ? (
          <>
            <Modal.Header closeButton>
              <Modal.Title>¡Producto añadido!</Modal.Title>
            </Modal.Header>
            <Modal.Body className="d-flex align-items-center gap-3">
              <img
                src={modal.producto.imagenUrl}
                alt={modal.producto.nombre}
                style={{ width: '70px', height: '70px', objectFit: 'contain' }}
              />
              <div>
                <p className="fw-semibold mb-1">{modal.producto.nombre}</p>
                <p className="mb-0">{formatoPrecio(modal.producto.precioFinal)}</p>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="link" className="btn-seguir" onClick={cerrarModal}>
                Seguir comprando
              </Button>
              <Button variant="link" className="btn-ir" onClick={() => navigate('/carrito')}>
                Ir al carrito
              </Button>
            </Modal.Footer>
          </>
        ) : null}
      </Modal>
    </main>
  );
}