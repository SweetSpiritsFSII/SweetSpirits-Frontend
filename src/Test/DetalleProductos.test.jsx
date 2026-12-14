import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { vi, it, expect } from 'vitest';
import { CarritoContext } from '../Tienda/Carrito/Carrito'; 
import DetalleProductos from '../Tienda/Productos/detalleProductos';

it('muestra el detalle del producto y lo agrega al carrito', async () => {
  const agregarProducto = vi.fn();

  global.fetch = vi.fn().mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      ok: true,
      producto: {
        id_producto: 1,
        codigo: 'PR-085',
        nombre: 'Pastel trilogía de frutos silvestres',
        descripcion: 'Refrescante postre de frutos silvestres sin preservantes',
        imagen_url: 'imagen.png',
        precio: 15990,
        en_oferta: 1,
        porc_oferta: 10,
        precio_final: 14391,
      },
    }),
  });

  render(
    <MemoryRouter initialEntries={['/producto/PR-085']}>
      <CarritoContext.Provider value={{ agregarProducto }}>
        <Routes>
          <Route path="/producto/:codigo" element={<DetalleProductos />} />
        </Routes>
      </CarritoContext.Provider>
    </MemoryRouter>
  );

  expect(screen.getByText('Cargando producto...')).toBeInTheDocument();

  expect(await screen.findByRole('heading', { name: 'Pastel trilogía de frutos silvestres' })).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith('/api/v1/productos/PR-085');

  expect(screen.getByText('-10%')).toBeInTheDocument();
  expect(screen.getByText('Refrescante postre de frutos silvestres sin preservantes')).toBeInTheDocument(); 

  const formato = (valor) => new Intl.NumberFormat('es-CL').format(valor);
  const precioBase = 15990; 
  const iva = Math.round(precioBase * 0.19);
  const neto = precioBase - iva;

  expect(screen.getByText(formato(precioBase))).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));
  expect(agregarProducto).toHaveBeenCalledWith({
    id: 1,
    nombre: 'Pastel trilogía de frutos silvestres',
    precio: 15990,
    imagen: 'imagen.png',
  });
});