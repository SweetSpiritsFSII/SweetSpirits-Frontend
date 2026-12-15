import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi, it, expect } from 'vitest';
import CarritoPage from '../Tienda/Carrito/DetallesCarrito'; 
import { CarritoContext } from '../Tienda/Carrito/Carrito';

it('muestra los productos del carrito y el resumen', async () => {
  const eliminarProducto = vi.fn();
  const limpiarCarrito = vi.fn();

  const valorContexto = {
    carrito: [
      { id: 1, nombre: 'Torta de piña', precio: 12990, cantidad: 2, imagen: 'pina_torta.png' },
      { id: 2, nombre: 'Torta selva negra', precio: 18990, cantidad: 1, imagen: 'selva_negra_torta.png' },
    ],
    eliminarProducto,
    limpiarCarrito,
    totalProductos: 3,
    costoTotal: 44970,
  };

  render(
    <MemoryRouter>
      <CarritoContext.Provider value={valorContexto}>
        <CarritoPage />
      </CarritoContext.Provider>
    </MemoryRouter>
  );

  expect(screen.getByText('Carrito de Compras')).toBeInTheDocument();
  expect(screen.getByText('Torta de piña')).toBeInTheDocument();
  expect(screen.getByText('Torta selva negra')).toBeInTheDocument();

  expect(screen.getByText(`$${(12990).toLocaleString('es-CL')}`)).toBeInTheDocument();
  expect(screen.getAllByText(`$${(18990).toLocaleString('es-CL')}`)[0]).toBeInTheDocument();

  expect(screen.getByText('Total artículos:')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Proceder al Pago' })).toHaveAttribute('href', '/compras');

  await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
  expect(eliminarProducto).toHaveBeenCalledWith(1);

  await userEvent.click(screen.getByRole('button', { name: 'Vaciar Carrito' }));
  expect(limpiarCarrito).toHaveBeenCalled();
});