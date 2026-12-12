import React, { useState, useEffect } from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import './categoriaA.css';
import { obtenerUsuario } from '../../roles';

export default function CategoriasAdmin() {
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [nombreCategoria, setNombreCategoria] = useState('');
  const [codigo, setCodigo] = useState(null); 
  //estado del modal de mensajes
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: '',
    message: '',
    isSuccess: false,
    reabrirFormulario: false,
  });
  const [categoriaAEliminar, setCategoriaAEliminar] = useState(null);

  //solo el admin puede crear, editar y eliminar
  const esEditor = obtenerUsuario()?.rol === 'admin';
  const columnas = esEditor ? 5 : 3;

  const url_categoria = '/api/v1/categorias';

  const mostrarModal = (title, message, isSuccess, reabrirFormulario = false) => {
    setModalContent({ title, message, isSuccess, reabrirFormulario });
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    if (modalContent.reabrirFormulario) {
      document.getElementById('cuadro-ingreso-categorias').showModal();
    }
  };

  const cargarCategorias = async () => {
    try {
      const resCat = await fetch(url_categoria);

      if (!resCat.ok) {
        throw new Error('Error al obtener las categorías');
      }

      const dataCategoria = await resCat.json();
      setCategorias(Array.isArray(dataCategoria) ? dataCategoria : []);
    } catch (error) {
      console.error('Error al conectar con el servidor:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCategorias();
  }, []);

  const abrirCrear = () => {
    setCodigo(null);
    setNombreCategoria('');
    document.getElementById('cuadro-ingreso-categorias').showModal();
  };

  const abrirEditar = (cat) => {
    setCodigo(cat.codigo);
    setNombreCategoria(cat.nombre);
    document.getElementById('cuadro-ingreso-categorias').showModal();
  };

  const limpiarFormulario = () => {
    setCodigo(null);
    setNombreCategoria('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const editando = codigo !== null;
    const url = editando
      ? `${url_categoria}/actualizar/${encodeURIComponent(codigo)}`
      : `${url_categoria}/guardar`;

    try {
      const response = await fetch(url, {
        method: editando ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nombre: nombreCategoria }),
      });

      document.getElementById('cuadro-ingreso-categorias').close();

      if (response.ok) {
        cargarCategorias();
        mostrarModal(
          editando ? 'Categoria actualizada' : 'Categoria agregada',
          editando
            ? 'Categoria actualizada exitosamente'
            : 'Categoria agregada exitosamente',
          true
        );
      } else if (response.status === 404) {
        mostrarModal('Error', 'La categoria no existe', false, true);
      } else {
        const data = await response.json().catch(() => ({}));
        mostrarModal(
          'Error al guardar', data.error || 'Error al guardar la categoria', false, true);
      }
    } catch (error) {
      console.error('Error en la petición:', error);
      document.getElementById('cuadro-ingreso-categorias').close();
      mostrarModal('Error de Conexion', 'No se pudo conectar con el servidor', false, true);
    }
  };

  const handleEliminar = (cat) => {
    setCategoriaAEliminar(cat);
  }

  const cancelarEliminar = () => {
    setCategoriaAEliminar(null);
  };

  const confirmarEliminar = async () => {
    const cat = categoriaAEliminar;
    setCategoriaAEliminar(null);

    try {
      const response = await fetch(
        `${url_categoria}/eliminar/${encodeURIComponent(cat.codigo)}`,
        { method: 'DELETE' }
      );

      if (response.ok) {
        cargarCategorias();
        mostrarModal('Categoria eliminada', 'Categoria eliminada exitosamente', true);
      } else if (response.status === 404) {
        mostrarModal('Error', 'La categoria no existe', false);
      } else {
        mostrarModal('Error', 'No se pudo eliminar la categoria', false);
      }
    } catch (error) {
      console.error('Error al eliminar categoría: ', error);
      mostrarModal('Error de Conexion', 'No se pudo conectar con el servidor', false);
    }
  };

  return (
    <div className="container-fluid flex-grow-1 p-0">
      <div className="row m-0 min-vh-100">

        <div className="col-10 col-sm-9 col-xl-10 p-4">
          <h2 className="mb-4">Categorías</h2>

          <table className="table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Código</th>
                <th scope="col">Nombre de la Categoría</th>
                {esEditor && (
                  <>
                    <th scope="col"></th>
                    <th scope="col"></th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={columnas} className="text-center">Cargando categorías...</td>
                </tr>
              ) : categorias.length > 0 ? (
                categorias.map((cat, index) => (
                  <tr key={cat.codigo}>
                    <th scope="row">{index + 1}</th>
                    <td>{cat.codigo}</td>
                    <td>{cat.nombre}</td>
                    {esEditor && (
                      <>
                        <td><button className="btn button-editar-categoria" onClick={() => abrirEditar(cat)}>Editar</button></td>
                        <td><button className="btn button-eliminar-categoria" onClick={() => handleEliminar(cat)}>Eliminar</button></td>
                      </>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columnas} className="text-center">No hay categorías registradas</td>
                </tr>
              )}
            </tbody>
          </table>

          {esEditor && (
            <button className="btn button-nuevo-categoria" onClick={abrirCrear}>
              Agregar categoría
            </button>
          )}

          <dialog id="cuadro-ingreso-categorias" onClose={limpiarFormulario}>
            <form className="cuadro-registro" onSubmit={handleSubmit}>
              <h3>{codigo ? 'Editar categoría' : 'Ingresar categoría'}</h3>

              <label htmlFor="nombre_categoria">Nombre: </label>
              <input
                type="text"
                id="nombre_categoria"
                value={nombreCategoria}
                onChange={(e) => setNombreCategoria(e.target.value)}
                required
              />

              <div className="d-flex gap-2 mt-3">
                <button type="submit" className="btn button-editar-categoria">
                  {codigo ? 'Actualizar' : 'Agregar'}
                </button>
                <button
                  type="button"
                  className="btn button-eliminar-categoria"
                  onClick={() => document.getElementById('cuadro-ingreso-categorias').close()}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </dialog>
        </div>
      </div>
      
      {/*modal de confirmacion para eliminar */}
      <Modal show={categoriaAEliminar !== null} onHide={cancelarEliminar} centered>
        <Modal.Header closeButton>
          <Modal.Title>Eliminar Categoria</Modal.Title>
        </Modal.Header>

        <Modal.Body className="text-start">
          <p>¿Eliminar la categoría "{categoriaAEliminar?.nombre}"?</p>
        </Modal.Body>

        <Modal.Footer>
          <Button className="button-eliminar-categoria" onClick={cancelarEliminar}>
            Cancelar
          </Button>
          <Button className="button-editar-categoria" onClick={confirmarEliminar}>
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
          <Button className="button-editar-categoria" onClick={cerrarModal}>
            Aceptar
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}