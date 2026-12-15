import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, it, expect, afterEach } from 'vitest';
import Blog from '../Tienda/Blog/Blogs';
import { json } from 'express';

afterEach(() => {
  vi.restoreAllMocks();
});


it('muestra la lista de blogs presentes en la base de datos MySQL', async () => {
  global.fetch = vi.fn().mockResolvedValueOnce({
    ok: true,
    json: async () => [
      {
        codigo: 1,
        titulo: 'Torta de 3 leches',
        contenido: 'imagen_3_leches.jpg',
        imagen: 'imagen_3_leches.png',
      },
      {
        codigo: 2,
        titulo: 'Torta de piña familiar',
        contenido: 'Torta a base de piña y merengue para 8 personas.',
        imagen: 'imagen_torta_pina.jpg',
      },
    ],
  });

  render(
    <MemoryRouter initialEntries={['/blogs']}>
      <Blog />
    </MemoryRouter>
  );

  expect(screen.getAllByText('Cargando blogs...').length).toBeGreaterThan(0);

  expect(await screen.findByText('Torta de piña familiar')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Blogs' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Crear Blog' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Editar' })).not.toBeInTheDocument();
});