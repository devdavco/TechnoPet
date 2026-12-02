import { apiFetch } from "../../../services/api.js";
import { iniciarSesion, obtenerSesion } from "../../auth/auth.js";
import { validarRegistro } from "./validar-registro.js";

// Si ya hay sesión iniciada, no mostramos el registro
const sesionActual = obtenerSesion();
if (sesionActual) {
  window.location.replace(sesionActual.rol === "admin" ? "./admin.html" : "./index.html");
}

const form = document.getElementById("registro-form");
const mensaje = document.getElementById("registro-mensaje");
const botonesMostrar = document.querySelectorAll("[data-toggle-password]");

botonesMostrar.forEach((boton) => {
  boton.addEventListener("click", () => {
    const input = document.getElementById(boton.dataset.togglePassword);
    const oculto = input.type === "password";
    input.type = oculto ? "text" : "password";
    boton.textContent = oculto ? "Ocultar" : "Mostrar";
  });
});

function leerFormulario() {
  const campos = form.elements;
  return {
    nombreCompleto: campos.nombreCompleto.value.trim().replace(/\s+/g, " "),
    telefono: campos.telefono.value.replace(/\s/g, ""),
    email: campos.email.value.trim().toLowerCase(),
    password: campos.password.value,
    confirmarPassword: campos.confirmarPassword.value,
    terminos: campos.terminos.checked,
    novedades: campos.novedades.checked,
  };
}

function mostrarErrores(errores) {
  form.querySelectorAll(".form-control, .form-check-input").forEach((campo) => {
    const error = errores[campo.id];
    campo.classList.toggle("is-invalid", Boolean(error));
    if (error) {
      campo.closest(".mb-3, .form-check").querySelector(".invalid-feedback").textContent = error;
    }
  });
}

function mostrarMensaje(texto, tipo) {
  mensaje.className = `alert alert-${tipo} py-2 small`;
  mensaje.textContent = texto;
}

function limpiarFormulario() {
  form.reset();
  botonesMostrar.forEach((boton) => {
    document.getElementById(boton.dataset.togglePassword).type = "password";
    boton.textContent = "Mostrar";
  });
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensaje.classList.add("d-none");

  const datos = leerFormulario();
  // El correo repetido lo revisa el backend al registrar
  const errores = validarRegistro(datos, []);
  mostrarErrores(errores);

  const primerError = Object.keys(errores)[0];
  if (primerError) {
    document.getElementById(primerError).focus();
    return;
  }

  // Mismos nombres de campo que la entidad Usuario del backend
  const usuario = {
    nombre: datos.nombreCompleto,
    numTelefono: datos.telefono,
    email: datos.email,
    contrasena: datos.password,
  };

  // Evita que un doble clic intente crear la cuenta dos veces
  const botonEnviar = form.querySelector('button[type="submit"]');
  botonEnviar.disabled = true;
  botonEnviar.textContent = "Creando cuenta...";

  let creado;
  try {
    creado = await apiFetch("/registro", { method: "POST", body: usuario });
  } catch (error) {
    botonEnviar.disabled = false;
    botonEnviar.textContent = "Crear cuenta";
    if (error.status === 400) {
      // El backend responde 400 cuando el correo ya está registrado
      mostrarErrores({ email: error.message });
      document.getElementById("email").focus();
    } else {
      mostrarMensaje("No se pudo crear tu cuenta. Intenta de nuevo.", "danger");
    }
    return;
  }

  // Cuenta creada: iniciamos sesión automáticamente con el mismo correo y contraseña.
  // Sin "recordarme" (sessionStorage), igual que el login por defecto.
  mostrarMensaje(`¡Cuenta creada con éxito, ${creado.nombre}! Iniciando sesión...`, "success");

  let rol = null;
  try {
    rol = await iniciarSesion(datos.email, datos.password, false);
  } catch (error) {
    console.error("No se pudo iniciar sesión automáticamente:", error);
  }

  limpiarFormulario();

  if (rol) {
    // Si el usuario venía a finalizar una compra, el carrito sigue guardado y puede continuar
    window.location.href = rol === "admin" ? "./admin.html" : "./index.html";
    return;
  }

  // Si el inicio de sesión automático falla, la cuenta ya existe: lo mandamos al login
  botonEnviar.disabled = false;
  botonEnviar.textContent = "Crear cuenta";
  mostrarMensaje(`¡Cuenta creada con éxito, ${creado.nombre}! Inicia sesión para continuar.`, "success");
  setTimeout(() => {
    window.location.href = "./login.html";
  }, 2000);
});