import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import Comentarios from "../Admin/Comentarios/comentarios";

const crearFetch = (ok, body) =>
  vi.fn(() => Promise.resolve({ ok, json: () => Promise.resolve(body) }));

const listaComentarios = [
  {
    id: 1,
    nombre: "Manuel",
    apellido: "Salgado",
    correo: "manu@duoc.cl",
    comentario: "Buena atención, producto regular",
  },
  {
    id: 2,
    nombre: "Eliana",
    apellido: "Maturana",
    correo: "eli@duoc.cl",
    comentario: "Línea uno\nLínea dos",
  },
];

//funcion cargarComentarios (useEffect)
describe("Vista Comentarios - cargarComentarios", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("cargarComentarios: consulta la API con GET al montar el componente", async () => {
    const fetchMock = crearFetch(true, listaComentarios);
    vi.stubGlobal("fetch", fetchMock);

    render(<Comentarios />);
    await screen.findByText("Ana");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/v1/comentarios");
  });

  it("cargarComentarios: muestra el titulo y los encabezados de la tabla", async () => {
    vi.stubGlobal("fetch", crearFetch(true, listaComentarios));

    render(<Comentarios />);
    await screen.findByText("Ana");

    expect(
      screen.getByRole("heading", { name: "Comentarios" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Nombre" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Apellido" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Correo" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Comentario" })
    ).toBeInTheDocument();
  });

  it("cargarComentarios: muestra una fila por cada comentario con sus datos", async () => {
    vi.stubGlobal("fetch", crearFetch(true, listaComentarios));

    render(<Comentarios />);
    await screen.findByText("Manuel");

    // 1 fila de encabezado + 2 de datos
    const filas = screen.getAllByRole("row");
    expect(filas).toHaveLength(3);

    const primera = within(filas[1]);
    expect(primera.getByText("Manuel")).toBeInTheDocument();
    expect(primera.getByText("Salgado")).toBeInTheDocument();
    expect(primera.getByText("manu@duoc.cl")).toBeInTheDocument();
    expect(primera.getByText("Buena atención, producto regular")).toBeInTheDocument();

    const segunda = within(filas[2]);
    expect(segunda.getByText("Eliana")).toBeInTheDocument();
    expect(segunda.getByText("Maturana")).toBeInTheDocument();
    expect(segunda.getByText("eli@duoc.cl")).toBeInTheDocument();
  });

  it("cargarComentarios: conserva los saltos de linea del comentario", async () => {
    vi.stubGlobal("fetch", crearFetch(true, listaComentarios));

    render(<Comentarios />);
    await screen.findByText("Luis");

    const celda = screen.getByText(/Línea uno/);
    expect(celda).toHaveTextContent("Línea uno Línea dos");
    expect(celda).toHaveStyle({ whiteSpace: "pre-wrap" });
    expect(celda).toHaveClass("text-start");
  });

  it("cargarComentarios: muestra aviso informativo cuando no hay comentarios", async () => {
    vi.stubGlobal("fetch", crearFetch(true, []));

    render(<Comentarios />);

    const aviso = await screen.findByText("Aún no hay comentarios.");
    expect(aviso).toHaveClass("alert-info");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("cargarComentarios: muestra el error del servidor y no muestra la tabla", async () => {
    vi.stubGlobal(
      "fetch",
      crearFetch(false, { error: "Acceso no autorizado" })
    );

    render(<Comentarios />);

    const alerta = await screen.findByText("Acceso no autorizado");
    expect(alerta).toHaveClass("alert-danger");
    expect(screen.queryByText("Aún no hay comentarios.")).not.toBeInTheDocument();
  });

  it("cargarComentarios: usa un mensaje por defecto si el servidor no entrega error", async () => {
    vi.stubGlobal("fetch", crearFetch(false, {}));

    render(<Comentarios />);

    const alerta = await screen.findByText(
      "No se pudieron obtener los comentarios"
    );
    expect(alerta).toHaveClass("alert-danger");
  });

  it("cargarComentarios: muestra un error si falla la conexion", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.reject(new Error("sin conexion")))
    );

    render(<Comentarios />);

    const alerta = await screen.findByText("Error al conectar con el servidor");
    expect(alerta).toHaveClass("alert-danger");
  });
});