const CLAVE_CARRITO = "veterinaria_carrito";

function obtenerCarrito() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
    } catch {
        return [];
    }
}

function guardarCarrito(carrito) {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
}

function formatoPrecio(valor) {
    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0
    }).format(valor);
}

function actualizarContador() {
    const contador = document.getElementById("contador-carrito");
    if (!contador) return;
    const cantidad = obtenerCarrito().reduce((suma, item) => suma + item.cantidad, 0);
    contador.textContent = cantidad;
}

function agregarAlCarrito(nombre, precio) {
    const carrito = obtenerCarrito();
    const existente = carrito.find(item => item.nombre === nombre);
    if (existente) {
        existente.cantidad += 1;
    } else {
        carrito.push({ nombre, precio, cantidad: 1 });
    }
    guardarCarrito(carrito);
    actualizarContador();
}

function dibujarCarrito() {
    const lista = document.getElementById("lista-carrito");
    if (!lista) return;

    const carrito = obtenerCarrito();
    if (carrito.length === 0) {
        lista.innerHTML = '<div class="carrito-vacio"><p>Tu carrito está vacío.</p><a class="boton" href="catalogo.html">Ir al catálogo</a></div>';
        actualizarTotales(0);
        return;
    }

    lista.innerHTML = "";
    carrito.forEach((item, indice) => {
        const fila = document.createElement("div");
        fila.className = "item-carrito";

        const nombre = document.createElement("p");
        nombre.textContent = item.nombre;

        const precio = document.createElement("strong");
        precio.textContent = formatoPrecio(item.precio * item.cantidad);

        const controles = document.createElement("div");
        controles.className = "cantidad-control";

        const menos = document.createElement("button");
        menos.type = "button";
        menos.textContent = "−";
        menos.setAttribute("aria-label", "Quitar una unidad");
        menos.addEventListener("click", () => cambiarCantidad(indice, -1));

        const cantidad = document.createElement("span");
        cantidad.textContent = item.cantidad;

        const mas = document.createElement("button");
        mas.type = "button";
        mas.textContent = "+";
        mas.setAttribute("aria-label", "Agregar una unidad");
        mas.addEventListener("click", () => cambiarCantidad(indice, 1));

        const quitar = document.createElement("button");
        quitar.type = "button";
        quitar.className = "quitar-item";
        quitar.textContent = "Eliminar";
        quitar.addEventListener("click", () => eliminarProducto(indice));

        controles.append(menos, cantidad, mas, quitar);
        fila.append(nombre, precio, controles);
        lista.appendChild(fila);
    });

    const total = carrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
    actualizarTotales(total);
}

function actualizarTotales(total) {
    const subtotal = document.getElementById("subtotal");
    const totalElemento = document.getElementById("total");
    if (subtotal) subtotal.textContent = formatoPrecio(total);
    if (totalElemento) totalElemento.textContent = formatoPrecio(total);
}

function cambiarCantidad(indice, cambio) {
    const carrito = obtenerCarrito();
    if (!carrito[indice]) return;
    carrito[indice].cantidad += cambio;
    if (carrito[indice].cantidad <= 0) carrito.splice(indice, 1);
    guardarCarrito(carrito);
    dibujarCarrito();
    actualizarContador();
}

function eliminarProducto(indice) {
    const carrito = obtenerCarrito();
    carrito.splice(indice, 1);
    guardarCarrito(carrito);
    dibujarCarrito();
    actualizarContador();
}

function actualizarMetodoPago() {
    const detalle = document.getElementById("detalle-pago");
    if (!detalle) return;

    const seleccionado = document.querySelector('input[name="pago"]:checked');
    if (!seleccionado || seleccionado.value === "transferencia") {
        detalle.innerHTML = "<p><strong>Pago por transferencia</strong></p><p>Alias de ejemplo: <strong>VETERINARIA.DEMO</strong></p><p>Reemplazá este alias por el de tu cuenta antes de publicar la página.</p><p>En una tienda real, el pedido quedaría pendiente hasta verificar el pago.</p>";
    } else {
        detalle.innerHTML = "<p><strong>Pago con tarjeta</strong></p><p>Para cobrar con tarjeta necesitás integrar una plataforma de pago segura, como Mercado Pago.</p><p>Este sitio de demostración no solicita ni guarda números de tarjeta.</p>";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".agregar-carrito").forEach(boton => {
        boton.addEventListener("click", () => {
            agregarAlCarrito(boton.dataset.nombre, Number(boton.dataset.precio));
            const textoOriginal = boton.textContent;
            boton.textContent = "Agregado";
            setTimeout(() => boton.textContent = textoOriginal, 1000);
        });
    });

    actualizarContador();
    dibujarCarrito();

    document.querySelectorAll('input[name="pago"]').forEach(opcion => {
        opcion.addEventListener("change", actualizarMetodoPago);
    });
    actualizarMetodoPago();

    const formulario = document.getElementById("form-compra");
    if (formulario) {
        formulario.addEventListener("submit", evento => {
            evento.preventDefault();
            const carrito = obtenerCarrito();
            if (carrito.length === 0) {
                alert("Primero agregá algún producto al carrito.");
                return;
            }

            const cliente = document.getElementById("cliente").value.trim();
            const email = document.getElementById("email-compra").value.trim();
            const metodo = document.querySelector('input[name="pago"]:checked').value;
            const total = carrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0);

            sessionStorage.setItem("ultimoPedido", JSON.stringify({
                cliente,
                email,
                metodo,
                total,
                productos: carrito
            }));
            localStorage.removeItem(CLAVE_CARRITO);
            window.location.href = "confirmacion.html";
        });
    }

    const confirmacion = document.getElementById("datos-confirmacion");
    if (confirmacion) {
        const pedido = JSON.parse(sessionStorage.getItem("ultimoPedido") || "null");
        if (!pedido) {
            confirmacion.textContent = "No hay ningún pedido para mostrar.";
        } else {
            const texto = document.createElement("p");
            texto.textContent = `Gracias, ${pedido.cliente}. Registramos tu pedido de demostración por ${formatoPrecio(pedido.total)}.`;
            const metodo = document.createElement("p");
            metodo.textContent = pedido.metodo === "transferencia"
                ? "Medio elegido: transferencia bancaria. El pago todavía no fue realizado ni verificado."
                : "Medio elegido: tarjeta. Falta conectar una plataforma de pago para procesarlo.";
            const correo = document.createElement("p");
            correo.textContent = `Correo indicado: ${pedido.email}`;
            confirmacion.append(texto, metodo, correo);
        }
    }
});
