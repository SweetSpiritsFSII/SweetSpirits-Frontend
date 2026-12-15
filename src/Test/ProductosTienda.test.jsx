import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, it, expect } from 'vitest';
import { CarritoContext } from '../Tienda/Carrito/Carrito';
import CatalogoProductos from '../Tienda/Productos/producto';

it('muestra el catálogo de productos traído del servidor', async () => {
  const productos = [
    {
      codigo: 'PR-54',
      nombre: 'Torta de milhojas',
      stock: 20,
      precio: 33500,
      precioFinal: 33500,
      imagenUrl: 'milhojas.png',
      enOferta: false,
      porcOferta: 0,
    },
    {
      codigo: 'PR-28',
      nombre: 'Panqueque de platáno',
      stock: 12,
      precio: 12500,
      precioFinal: 10625,
      imagenUrl: 'panqueque.png',
      enOferta: true,
      porcOferta: 15,
    },
  ];

  global.fetch = vi.fn((url) =>
    Promise.resolve({
      ok: true,
      json: async () => (url === '/api/v1/productos' ? productos : []),
    })
  );

  render(
    <MemoryRouter>
      <CarritoContext.Provider value={{ agregarProducto: vi.fn() }}>
        <CatalogoProductos />
      </CarritoContext.Provider>
    </MemoryRouter>
  );

  expect(screen.getByText('Cargando catálogo...')).toBeInTheDocument();

  expect(await screen.findByText('Torta de milhojas')).toBeInTheDocument();
  expect(screen.getByText('Panqueque de platáno')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Catálogo de Productos' })).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith('/api/v1/productos');

  expect(screen.getByText(`$${(33500).toLocaleString('es-CL')}`)).toBeInTheDocument();
  expect(screen.getByText(`$${(12500).toLocaleString('es-CL')}`)).toBeInTheDocument();
  expect(screen.getByText(`$${(10625).toLocaleString('es-CL')}`)).toBeInTheDocument();

  expect(screen.getByText('Stock: 20')).toBeInTheDocument();
  expect(screen.getByText('Stock: 12')).toBeInTheDocument();

  expect(screen.getByRole('link', { name: /Torta de milhojas/ })).toHaveAttribute('href', '/producto/PR-54');
});