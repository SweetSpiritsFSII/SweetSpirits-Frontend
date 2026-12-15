import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import Compras from "../Tienda/Comprar/compras";
import CompraExito from "../Tienda/Comprar/compraExito";
import CompraFallo from "../Tienda/Comprar/compraFallo";
import { CarritoContext } from "../Tienda/Carrito/Carrito";

const navigateMock = vi.hoisted(() => vi.fn());

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => navigateMock };
});

vi.mock("../Carrito/Carrito", async () => {
  const { createContext } = await import("react");
  return { CarritoContext: createContext(null) };
});

const html2pdfMock = vi.hoisted(() => {
  const cadena = { set: vi.fn(), from: vi.fn(), save: vi.fn() };
  const funcion = vi.fn();
  return { cadena, funcion };
});

vi.mock("html2pdf.js", () => ({ default: html2pdfMock.funcion }));

const responder = (data, ok = true) =>
  Promise.resolve({ ok, json: () => Promise.resolve(data) });

beforeEach(() => {
  navigateMock.mockClear();
  localStorage.clear();
  html2pdfMock.funcion.mockReset().mockReturnValue(html2pdfMock.cadena);
  html2pdfMock.cadena.set.mockReset().mockReturnValue(html2pdfMock.cadena);
  html2pdfMock.cadena.from.mockReset().mockReturnValue(html2pdfMock.cadena);
  html2pdfMock.cadena.save.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/*Vista Compras (compras.jsx) - función submit*/
describe("Vista Compras - función submit", () => {
  const carritoMock = [
    { id: 1, nombre: "Pastel de chocolate", imagen: "/img/a.jpg", precio: 11990, cantidad: 5 },
  ];

  beforeEach(()=>{
    localStorage.setItem("usuario", JSON.stringify({token: "token-prueba"}))
  })

  const renderizar = () =>
    render(
      <MemoryRouter>
        <CarritoContext.Provider
          value={{
            carrito: carritoMock,
            costoTotal: 59950,
            totalProductos: 5,
            limpiarCarrito: vi.fn(),
          }}
        >
          <Compras />
        </CarritoContext.Provider>
      </MemoryRouter>
    );

  const completarFormulario = async (user) => {
    await user.type(screen.getByPlaceholderText("Correo Electrónico"), "manu@duoc.cl");
    await user.type(screen.getByPlaceholderText("Nombre"), "Manuel");
    await user.type(screen.getByPlaceholderText("Apellido"), "Salgado");
    await user.type(screen.getByPlaceholderText("Teléfono"), "912345678");
    await user.type(screen.getByPlaceholderText("Calle"), "Av. Siempre Viva 123");
    await user.selectOptions(screen.getByRole("combobox"), "metropolitana");
    await user.type(screen.getByPlaceholderText("Comuna"), "Santiago");
    await user.click(screen.getByRole("button", { name: "Pagar $59.950" }));
  };

  it("inicia el pago y redirige a WebPay con el token_ws", async () => {
    const urlWebPay = "https://webpay.prueba/pagar";
    const fetchMock = vi.fn(() => responder({url: urlWebPay, token: "abc123"}));
    vi.stubGlobal("fetch", fetchMock);

    const submitSpy = vi
      .spyOn(HTMLFormElement.prototype, "submit")
      .mockImplementation(() => {});
    const user = userEvent.setup();

    renderizar();
    await completarFormulario(user);

    await waitFor(() => expect(submitSpy).toHaveBeenCalledTimes(1));

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/v1/compras/webpay/iniciar");
    expect(options.method).toBe("POST");
    expect(options.headers.Authorization).toBe("Bearer token-prueba");

    const cuerpo = JSON.parse(options.body);
    expect(cuerpo).toMatchObject({
      correo: "manu@duoc.cl",
      nombre: "Manuel",
      calle: "Av. Siempre Viva 123",
      region: "metropolitana",
      comuna: "Santiago",
    });
    expect(cuerpo.productos).toEqual([
      {productoId: 1, nombre: "Pastel de chocolate", cantidad: 5, precio: 11990}]);

    const form = document.querySelector(`form[action="${urlWebPay}"]`);
    expect(form.method).toBe("post");
    expect(form.querySelector('input[name="token_ws"]').value).toBe("abc123");
    expect(navigateMock).not.toHaveBeenCalled();
    form.remove();
  });

  it("va a /compraFallo con el error si no se puede iniciar el pago", async () => {
    vi.stubGlobal("fetch", vi.fn(() => responder({ error: "Pago rechazado"}, false)));
    const user = userEvent.setup();

    renderizar();
    await completarFormulario(user);

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith("/compraFallo", {
        state: { errorMsg: "Pago rechazado" },
      });
    });
  });
});

/*Vista CompraExito (compraExito.jsx) - funcion descargarPDF*/
describe("Vista CompraExito - funcion descargarPDF", () => {
  it("genera el PDF de la boleta con el nombre y las opciones correctas", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        responder({
          estado: "PAGADA",
          fecha: "2026-12-14T15:00:00",
          nombre: "Manuel",
          apellido: "Salgado",
          correo: "manu@duoc.cl",
          telefono: "912345678",
          calle: "Av. Siempre Viva 123",
          comuna: "Santiago",
          region: "metropolitana",
          total: 59950,
          detalles: [
            { producto: { nombre: "Pastel de chocolate", precio: 11990 }, cantidad: 5 },
          ],
        })
      )
    );
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/compraExito?compraId=55"]}>
        <CarritoContext.Provider value={{ limpiarCarrito: vi.fn() }}>
          <CompraExito />
        </CarritoContext.Provider>
      </MemoryRouter>
    );
    await screen.findByText("Detalle del Pedido");

    await user.click(screen.getByRole("button", { name: "Descargar Boleta en PDF" }));

    expect(html2pdfMock.funcion).toHaveBeenCalledTimes(1);
    expect(html2pdfMock.cadena.set).toHaveBeenCalledWith(
      expect.objectContaining({
        filename: "boleta_compra_55.pdf",
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
    );
    expect(html2pdfMock.cadena.from).toHaveBeenCalledWith(expect.any(HTMLElement));
    expect(html2pdfMock.cadena.save).toHaveBeenCalledTimes(1);
  });
});

/*Vista CompraFallo (compraFallo.jsx) - boton "Volver a Realizar el Pago"*/
describe("Vista CompraFallo - reintento del pago", () => {
  it("va a /compras enviando el id de la compra fallida", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter
        initialEntries={[
          { pathname: "/compraFallo", state: { compraId: 77, errorMsg: "Pago rechazado" } },
        ]}
      >
        <CompraFallo />
      </MemoryRouter>
    );

    expect(screen.getByText("Pago rechazado")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Volver a Realizar el Pago" }));

    expect(navigateMock).toHaveBeenCalledWith("/compras", {
      state: { reintentarCompraId: 77 },
    });
  });
});