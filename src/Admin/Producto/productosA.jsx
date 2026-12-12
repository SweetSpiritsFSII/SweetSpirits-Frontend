import React, { useState, useEffect, useRef } from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import './registroProductos.css';
import BotonExcel, { FORMATO_PESOS } from '../BotonExcel/BotonExcel';
import { obtenerUsuario } from '../../roles';

const CAMPO_ARCHIVO = 'imagen';

const FORM_VACIO = {
  nombre: '',
  descripcion: '',
  precio: '',
  stock: 0,
  codigoCategoria: '',
  imagenUrl: '',
  enOferta: '',
  porcOferta: ''
};

export default function ProductosAdmin() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [codigo, setCodigo] = useState(null);
  const [form, setForm] = useState(FORM_VACIO);
  const [archivo, setArchivo] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState('');
  //estado del modal de mensajes
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: '',
    message: '',
    isSuccess: false,
    reabrirFormulario: false,
  });
  const [productoAEliminar, setProductoAEliminar] = useState(null);

  const dialogRef = useRef(null);
  const inputArchivoRef = useRef(null);

  //solo el admin puede crear, editar y eliminar
  const esEditor = obtenerUsuario()?.rol === 'admin';
  const columnas = esEditor ? 12 : 10;

  const url_producto = '/api/v1/productos';
  const url_categoria = '/api/v1/categorias';

  const mostrarModal = (title, message, isSuccess, reabrirFormulario = false) => {
    setModalContent({ title, message, isSuccess, reabrirFormulario });
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    if (modalContent.reabrirFormulario) {
      dialogRef.current.showModal();
    }
  };

  const cargarProductos = async () => {
    try {
      const resProducto = await fetch(url_producto);
      if (!resProducto.ok) throw new Error('Error al obtener los productos');
      const dataProducto = await resProducto.json();
      setProductos(Array.isArray(dataProducto) ? dataProducto : []);
    } catch (error) {
      console.error('Error al conectar con el servidor:', error);
    }
  };

  const cargarCategorias = async () => {
    try {
      const resCategoria = await fetch(url_categoria);
      if (!resCategoria.ok) throw new Error('Error al obtener categorías');
      const dataCategoria = await resCategoria.json();
      setCategorias(Array.isArray(dataCategoria) ? dataCategoria : []);
    } catch (error) {
      console.error('Error al obtener categorías', error);
    }
  };

  useEffect(() => {
    const cargarTodo = async () => {
      await Promise.all([cargarProductos(), cargarCategorias()]);
      setCargando(false);
    };
    cargarTodo();
  }, []);

  useEffect(() => {
    return () => {
      if (vistaPrevia.startsWith('blob:')) URL.revokeObjectURL(vistaPrevia);
    };
  }, [vistaPrevia]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleArchivo = (e) => {
    const file = e.target.files[0];
    if (!file) {
      setArchivo(null);
      setVistaPrevia(form.imagenUrl);
      return;
    }
    if (!file.type.startsWith('image/')) {
      e.target.value = '';
      dialogRef.current.close();
      mostrarModal('Archivo no valido', 'El archivo debe ser una imagen', false, true);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      e.target.value = '';
      dialogRef.current.close();
      mostrarModal('Archivo muy grande', 'La imagen no puede pesar más de 5 MB', false, true);
      return;
    }
    setArchivo(file);
    setVistaPrevia(URL.createObjectURL(file));
  };

  const abrirAgregar = () => {
    setCodigo(null);
    setForm(FORM_VACIO);
    setArchivo(null);
    setVistaPrevia('');
    dialogRef.current.showModal();
  };

  const prepararEdicion = (prod) => {
    setCodigo(prod.codigo);
    setArchivo(null);
    setVistaPrevia(prod.imagenUrl || '');
    setForm({
      nombre: prod.nombre || '',
      descripcion: prod.descripcion || '',
      precio: prod.precio ?? '',
      stock: prod.stock ?? 0,
      codigoCategoria: prod.codigoCategoria || '',
      imagenUrl: prod.imagenUrl || '',
      enOferta: prod.enOferta ? 'SÍ' : 'NO',
      porcOferta: prod.porcOferta ?? ''
    });
    dialogRef.current.showModal();
  };

  const limpiarFormulario = () => {
    setCodigo(null);
    setForm(FORM_VACIO);
    setArchivo(null);
    setVistaPrevia('');
    if (inputArchivoRef.current) inputArchivoRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const editando = codigo !== null;
    const url = editando
      ? `${url_producto}/actualizar/${encodeURIComponent(codigo)}`
      : `${url_producto}/guardar`;

    const enOferta = form.enOferta === 'SÍ';

    const fd = new FormData();
    fd.append('nombre', form.nombre);
    fd.append('descripcion', form.descripcion);
    fd.append('precio', parseFloat(form.precio));
    fd.append('stock', parseInt(form.stock, 10) || 0);
    fd.append('codigoCategoria', form.codigoCategoria);
    fd.append('enOferta', enOferta);
    fd.append('porcOferta', enOferta ? parseInt(form.porcOferta, 10) || 0 : 0);
    if (archivo) fd.append(CAMPO_ARCHIVO, archivo);

    try {
      const response = await fetch(url, {
        method: editando ? 'PUT' : 'POST',
        body: fd
      });

      dialogRef.current.close();

      if (response.ok) {
        cargarProductos();
        mostrarModal(
          editando ? 'Producto actualizado' : 'Producto agregado',
          editando ? 'Producto actualizado exitosamente' : 'Producto agregado exitosamente',
          true
        );
      } else if (response.status === 404) {
        mostrarModal('Error', 'El producto o la categoría no existe', false, true);
      } else if (response.status === 413) {
        mostrarModal('Error', 'La imagen es demasiado grande', false, true);
      } else {
        const data = await response.json().catch(() => ({}));
        mostrarModal('Error al guardar',data.message || data.error || 'Error al guardar el producto',false,true);
      }
    } catch (error) {
      console.error('Error en la petición: ', error);
      dialogRef.current.close();
      mostrarModal('Error de Conexión', 'No se pudo conectar con el servidor', false, true);
    }
  };

  const handleEliminar = (prod) => {
    setProductoAEliminar(prod);
  };

  const cancelarEliminar = () => {
    setProductoAEliminar(null);
  };

  //se ejecuta al confirmar en el modal
  const confirmarEliminar = async () => {
    const prod = productoAEliminar;
    setProductoAEliminar(null);

    try {
      const response = await fetch(
        `${url_producto}/eliminar/${encodeURIComponent(prod.codigo)}`,
        { method: 'DELETE' }
      );

      if (response.ok) {
        cargarProductos();
        mostrarModal('Producto eliminado', 'Producto eliminado correctamente', true);
      } else if (response.status === 404) {
        mostrarModal('Error', 'El producto no existe', false);
      } else {
        mostrarModal('Error', 'Error al eliminar el producto', false);
      }
    } catch (error) {
      console.error('Hubo un error tratando de eliminar el producto', error);
      mostrarModal('Error de Conexión', 'No se pudo conectar con el servidor', false);
    }
  };

  const hojasExcel = () => [
    {
      nombre: 'Productos',
      encabezados: ['Código', 'Nombre', 'Descripción', 'Categoría', 'Stock', 'Precio', 'Imagen', '¿En oferta?', '% Oferta'],
      filas: productos.map(p => [
        p.codigo,
        p.nombre,
        p.descripcion,
        p.nombreCategoria,
        p.stock,
        p.precio,
        p.imagenUrl?.startsWith('data:') ? 'Imagen incrustada' : p.imagenUrl,
        p.enOferta ? 'SÍ' : 'NO',
        p.porcOferta
      ]),
      formatos: { 5: FORMATO_PESOS }
    }
  ];

  return (
    <div className="container-fluid flex-grow-1 p-0">
      <div className="row m-0 min-vh-80">
        <div className="p-4">
          {/*botones sobre la tabla*/}
          <div className="d-flex flex-wrap justify-content-end gap-2 mb-3">
            {esEditor && (
              <button className="btn btn-success button-nuevo-producto" id="ventana-ingreso-productos" onClick={abrirAgregar}>
                Agregar producto
              </button>
            )}

            <BotonExcel
              nombreArchivo="productos"
              obtenerHojas={hojasExcel}
              disabled={cargando || productos.length === 0}
            />
          </div>

          <table className="table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Código</th>
                <th scope="col">Nombre</th>
                <th scope="col">Descripción</th>
                <th scope="col">Categoría</th>
                <th scope="col">Stock</th>
                <th scope="col">Precio</th>
                <th scope="col">Imagen</th>
                <th scope="col">¿en oferta?</th>
                <th scope="col">%</th>
                {esEditor && (
                  <>
                    <th scope="col"></th>
                    <th scope="col"></th>
                  </>
                )}
              </tr>
            </thead>
            <tbody id="table-products">
              {cargando ? (
                <tr>
                  <td colSpan={columnas} className="text-center">Cargando productos...</td>
                </tr>
              ) : productos.length > 0 ? (
                productos.map((prod, index) => (
                  <tr key={prod.codigo}>
                    <th scope="row">{index + 1}</th>
                    <td>{prod.codigo}</td>
                    <td>{prod.nombre}</td>
                    <td>{prod.descripcion}</td>
                    <td>{prod.nombreCategoria}</td>
                    <td>{prod.stock}</td>
                    <td>${prod.precio}</td>
                    <td>
                      {prod.imagenUrl ? (
                        <img src={prod.imagenUrl} alt={prod.nombre} width="50" height="50" style={{ objectFit: 'cover' }} />
                      ) : (
                        'Sin imagen'
                      )}
                    </td>
                    <td>{prod.enOferta ? 'SÍ' : 'NO'}</td>
                    <td>{prod.porcOferta}</td>
                    {esEditor && (
                      <>
                        <td>
                          <button className="btn button-editar-producto" onClick={() => prepararEdicion(prod)}>
                            Editar
                          </button>
                        </td>
                        <td>
                          <button className="btn button-eliminar-producto" onClick={() => handleEliminar(prod)}>
                            Eliminar
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columnas} className="text-center">No hay productos registrados</td>
                </tr>
              )}
            </tbody>
          </table>

          <dialog id="cuadro-ingreso-productos" ref={dialogRef} onClose={limpiarFormulario}>
            <form className="cuadro-registro" id="forma-ingreso-productos" onSubmit={handleSubmit}>
              <h3>{codigo ? 'EDITAR PRODUCTO' : 'INGRESO DE PRODUCTOS'}</h3>

              <label htmlFor="nombre">Nombre: </label>
              <input type="text" id="nombre" value={form.nombre} onChange={handleChange} required />

              <label htmlFor="descripcion">Descripción: </label>
              <input type="text" id="descripcion" value={form.descripcion} onChange={handleChange} required />

              <label htmlFor="precio">Precio: </label>
              <input type="number" id="precio" min="0" step="any" value={form.precio} onChange={handleChange} required />

              <label htmlFor="stock">Stock: </label>
              <input type="number" id="stock" min="0" value={form.stock} onChange={handleChange} required />

              <label htmlFor="codigoCategoria">Categoría: </label>
              <select id="codigoCategoria" value={form.codigoCategoria} onChange={handleChange} required>
                <option value="">Seleccione la categoría</option>
                {categorias.map((cat) => (
                  <option key={cat.codigo} value={cat.codigo}>{cat.nombre}</option>
                ))}
              </select>

              <label htmlFor="imagen">Imagen: </label>
              <input
                type="file"
                id="imagen"
                accept="image/*"
                ref={inputArchivoRef}
                onChange={handleArchivo}
              />

              {vistaPrevia && (
                <img
                  src={vistaPrevia}
                  alt="Vista previa"
                  width="100"
                  height="100"
                  style={{ objectFit: 'cover', marginTop: '10px' }}
                />
              )}

              <label htmlFor="enOferta">¿en oferta?: </label>
              <select id="enOferta" value={form.enOferta} onChange={handleChange} required>
                <option value="">Seleccione...</option>
                <option value="SÍ">SÍ</option>
                <option value="NO">NO</option>
              </select>

              {form.enOferta === 'SÍ' && (
                <>
                  <label htmlFor="porcOferta">% oferta: </label>
                  <input type="number" id="porcOferta" min="0" max="100" value={form.porcOferta} onChange={handleChange} />
                </>
              )}

              <div className="acciones-formulario">
                <button type="submit" className="btn button-editar-producto">
                  {codigo ? 'Actualizar' : 'Aceptar'}
                </button>
                <button
                  type="button"
                  className="btn button-eliminar-producto"
                  id="btn-cerrar-cuadro"
                  onClick={() => dialogRef.current.close()}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </dialog>
        </div>
      </div>

      {/*modal de confirmacion para eliminar */}
      <Modal show={productoAEliminar !== null} onHide={cancelarEliminar} centered>
        <Modal.Header closeButton>
          <Modal.Title>Eliminar Producto</Modal.Title>
        </Modal.Header>

        <Modal.Body className="text-start">
          <p>¿Estás seguro de que deseas eliminar el producto "{productoAEliminar?.nombre}"?</p>
        </Modal.Body>

        <Modal.Footer>
          <Button className="button-eliminar-producto" onClick={cancelarEliminar}>
            Cancelar
          </Button>
          <Button className="button-editar-producto" onClick={confirmarEliminar}>
            Eliminar
          </Button>
        </Modal.Footer>
      </Modal>

      {/*modal para mensajes de exito y error */}
      <Modal show={showModal} onHide={cerrarModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>{modalContent.title}</Modal.Title>
        </Modal.Header>

        <Modal.Body className="text-start">
          <p>{modalContent.message}</p>
        </Modal.Body>

        <Modal.Footer>
          <Button className="button-editar-producto" onClick={cerrarModal}>
            Aceptar
          </Button>
        </Modal.Footer>
      </Modal>
      
    </div>
  );
}