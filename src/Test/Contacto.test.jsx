import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Contacto from "../Tienda/Contacto/contacto";

const crearFetch = (ok, body) =>
  vi.fn(() => Promise.resolve({ ok, json: () => Promise.resolve(body) }));

const datosValidos = {
  correo: "ana@duoc.cl",
  nombre: "Ana",
  apellido: "Pérez",
  comentario: "Excelente atención",
};

const campos = () => ({
  correo: screen.getByPlaceholderText("Correo electrónico"),
  nombre: screen.getByPlaceholderText("Nombre"),
  apellido: screen.getByPlaceholderText("Apellido"),
  comentario: screen.getByPlaceholderText(
    "Pedidos, tortas por encargo, sugerencias o cualquier receta que quieras compartir..."
  ),
});

const completarFormulario = async (user) => {
  const { correo, nombre, apellido, comentario } = campos();
  await user.type(correo, datosValidos.correo);
  await user.type(nombre, datosValidos.nombre);
  await user.type(apellido, datosValidos.apellido);
  await user.type(comentario, datosValidos.comentario);
};

const enviar = (user) =>
  user.click(
    screen.getByRole("button", { name: /Enviar mensaje mágico/i })
  );

//funcion handleChange y handleSubmit
describe("Vista Contacto - handleChange y handleSubmit", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("handleChange: actualiza cada campo del formulario mientras se escribe", async () => {
    const user = userEvent.setup();

    render(<Contacto />);
    await completarFormulario(user);

    const { correo, nombre, apellido, comentario } = campos();
    expect(correo).toHaveValue(datosValidos.correo);
    expect(nombre).toHaveValue(datosValidos.nombre);
    expect(apellido).toHaveValue(datosValidos.apellido);
    expect(comentario).toHaveValue(datosValidos.comentario);
  });

  it("handleSubmit: envia los datos por POST, muestra exito y limpia el formulario", async () => {
    const fetchMock = crearFetch(true, { ok: true });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<Contacto />);
    await completarFormulario(user);
    await enviar(user);

    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("¡Tu mensaje llego a la pasteleria! Te responderemos pronto 🍓");
    expect(alerta).toHaveClass("alert-success");

    const [url, options] = fetchMock.mock.calls[0];

    expect(url).toBe("/api/v1/comentarios");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual(datosValidos);

    const { correo, nombre, apellido, comentario } = campos();

    expect(correo).toHaveValue("");
    expect(nombre).toHaveValue("");
    expect(apellido).toHaveValue("");
    expect(comentario).toHaveValue("");
  });

  it("handleSubmit: muestra el mensaje de éxito cuando el servidor responde correctamente", async () => {
  vi.stubGlobal(
    "fetch",
    crearFetch(true, { ok: true, mensaje: "Gracias por escribirnos" })
  );
  const user = userEvent.setup();

  render(<Contacto />);
  await completarFormulario(user);
  await enviar(user);

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "¡Tu mensaje llego a la pasteleria! Te responderemos pronto 🍓"
  );
});

  it("handleSubmit: muestra el error del servidor y conserva lo escrito", async () => {
    vi.stubGlobal(
      "fetch",
      crearFetch(false, { ok: false, error: "Correo no autorizado" })
    );
    const user = userEvent.setup();

    render(<Contacto />);
    await completarFormulario(user);
    await enviar(user);

    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("Correo no autorizado");
    expect(alerta).toHaveClass("alert-danger");

    expect(campos().comentario).toHaveValue(datosValidos.comentario);
  });

  it("handleSubmit: muestra un error si falla la conexion", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.reject(new Error("sin conexion")))
    );
    const user = userEvent.setup();

    render(<Contacto />);
    await completarFormulario(user);
    await enviar(user);

    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("Oh no, el mensaje no pudo ser enviado. Intentalo de nuevo.");
    expect(alerta).toHaveClass("alert-danger");
  });

  it("no envia nada si el formulario esta incompleto", async () => {
    const fetchMock = crearFetch(true, { ok: true });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<Contacto />);
    await enviar(user);

    expect(fetchMock).not.toHaveBeenCalled();
  });
});