import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, it, expect } from 'vitest';
import CategoriasTienda from '../Tienda/Categorias/categorias'; 

it('muestra los productos de la categoría seleccionada', async () => {
  global.fetch = vi.fn().mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      ok: true,
      productos: [
        {
          id_producto: 1,
          codigo: 'PR-068',
          nombre: 'Torta de frutilla',
          descripcion: 'Fresco postre de frutillas silvestres',
          precio: 12000,
          imagen_url: 'https://stock.com/torta1.jpg',
        },
      ],
    }),
  });

  render(
    <MemoryRouter>
      <CategoriasTienda />
    </MemoryRouter>
  );

  expect(screen.getByText('Cargando productos...')).toBeInTheDocument();

  expect(await screen.findByText('Torta de frutilla')).toBeInTheDocument();
  expect(screen.getByText('Fresco postre de frutillas silvestres')).toBeInTheDocument();

  expect(fetch).toHaveBeenCalledWith('/api/v1/productos');

  expect(screen.getByRole('link', { name: /Torta de frutilla/i })).toHaveAttribute('href', '/producto/PR-068');

  const precioFormateado = (12000).toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  });
  expect(screen.getByText(precioFormateado)).toBeInTheDocument();
});