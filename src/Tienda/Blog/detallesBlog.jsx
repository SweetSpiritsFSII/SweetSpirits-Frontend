import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import './blog.css'
import { BsChevronLeft } from "react-icons/bs";

const url_blog = "/api/v1/blogs";

export default function DetallesBlog() {
  const {codigo_blog} = useParams();
  const [blog, setBlog] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarBlog = async () => {
      try {
        const res = await fetch(`${url_blog}/${codigo_blog}`);
        if(res.ok){
          setBlog(await res.json());
        }
      } catch (e) {
        console.error('Error al conectar con el servidor:', e);
      } finally {
        setCargando(false);
      }
    };

    cargarBlog();
  }, [codigo_blog]);

  const botonVolver = (
    <div className="contenedor-volver">
      <Button as={Link} to="/blogs" className="boton_volver_blog">
        <BsChevronLeft className="me-1" />Volver
      </Button>
    </div>
  );

  if (cargando) {
    return <div>Cargando blog...</div>;
  }

  if (!blog) {
    return (
      <div>
        <div>No se encontró el blog</div>
        {botonVolver}
      </div>
    );
  }

  return (
    <div>
      {botonVolver}
      <div>
        <Card className="separacion-titulo-parrafo">
          <Card.Img src={blog.imagen} className="tamano-imagen-blog-detalle" />
          <div className="contenido-texto-blog">
            <Card.Title className="titulo-blog-detalle">{blog.titulo}</Card.Title>
            <div className="parrafo-posicion-tamano">
              {blog.contenido}
            </div>
          </div>
        </Card>
      </div>
    </div> 
  );
}