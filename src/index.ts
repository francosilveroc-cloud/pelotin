
// --- Código de prueba solicitado por el profesor ---

const botonPrueba = document.querySelector<HTMLButtonElement>("#boton-prueba");
const mensajePrueba = document.querySelector<HTMLParagraphElement>("#mensaje-prueba");

if (botonPrueba !== null && mensajePrueba !== null) {
    botonPrueba.addEventListener("click", async () => {
        try {
            const respuesta = await fetch("http://localhost:3000/api/prueba");

            if (!respuesta.ok) {
                throw new Error("Error de conexión");
            }

            mensajePrueba.textContent = "Conexion exitosa con la base de datos";
        } catch (error) {
            console.log(error);
            mensajePrueba.textContent = "No se pudo conectar con la base de datos";
        }
    });
}

// --- Interfaz del producto ---

interface Producto {
    id: number;
    nombre: string;
    categoria: string;
    precio: number;
    stock: number;
}

// Lista de productos
let productos: Producto[] = [];

// --- Elementos del HTML ---

const formProducto = document.querySelector<HTMLFormElement>("#form-producto")!;

const inputNombre = document.querySelector<HTMLInputElement>("#nombre")!;
const selectCategoria = document.querySelector<HTMLSelectElement>("#categoria")!;
const inputPrecio = document.querySelector<HTMLInputElement>("#precio")!;
const inputStock = document.querySelector<HTMLInputElement>("#stock")!;

const filtroNombre = document.querySelector<HTMLInputElement>("#filtro-nombre")!;
const filtroCategoria = document.querySelector<HTMLSelectElement>("#filtro-categoria")!;
const filtroStock = document.querySelector<HTMLSelectElement>("#filtro-stock")!;

const contenedorProductos = document.querySelector<HTMLDivElement>("#lista-productos")!;

const elemTotalProductos = document.querySelector<HTMLElement>("#total-productos")!;
const elemTotalStock = document.querySelector<HTMLElement>("#total-stock")!;
const elemValorTotal = document.querySelector<HTMLElement>("#valor-total")!;

// --- Cargar productos desde MySQL ---

async function cargarProductos(): Promise<void> {
    try {
        const respuesta = await fetch("http://localhost:3000/api/productos");

        if (!respuesta.ok) {
            throw new Error("Error al cargar productos");
        }

        const datos = await respuesta.json();

        // Convertimos los datos recibidos a sus tipos correctos
        productos = datos.map((prod: any) => ({
            id: Number(prod.id),
            nombre: String(prod.nombre),
            categoria: String(prod.categoria),
            precio: Number(prod.precio),
            stock: Number(prod.stock)
        }));

        console.log("Productos cargados:", productos);

        renderizarProductos();

    } catch (error) {
        console.log("Error al cargar productos:", error);
        alert("No se pudieron cargar los productos");
    }
}

// --- Mostrar productos en pantalla ---

function renderizarProductos(): void {
    const textoNombre = filtroNombre.value.toLowerCase().trim();
    const catSeleccionada = filtroCategoria.value;
    const opcionStock = filtroStock.value;

    const productosFiltrados = productos.filter(prod => {
        const cumpleNombre = prod.nombre.toLowerCase().includes(textoNombre);

        const cumpleCategoria =
            catSeleccionada === "" || prod.categoria === catSeleccionada;

        let cumpleStock = true;

        if (opcionStock === "con-stock") {
            cumpleStock = prod.stock > 0;
        }

        if (opcionStock === "sin-stock") {
            cumpleStock = prod.stock === 0;
        }

        return cumpleNombre && cumpleCategoria && cumpleStock;
    });

    contenedorProductos.innerHTML = "";

    if (productosFiltrados.length === 0) {
        contenedorProductos.innerHTML =
            '<p style="grid-column: 1/-1; text-align: center; color: #777;">No se encontraron productos.</p>';

        actualizarResumen(productosFiltrados);
        return;
    }

    productosFiltrados.forEach(prod => {
        const tarjeta = document.createElement("div");

        tarjeta.className = "tarjeta-producto";

        const stockTexto = prod.stock > 0
            ? `<span class="stock-tag">Stock: ${prod.stock} u.</span>`
            : `<span class="stock-tag agotado">Agotado</span>`;

        tarjeta.innerHTML = `
            <h3>${prod.nombre}</h3>
            <span class="categoria-tag">${prod.categoria}</span>
            <div class="precio-tag">$${prod.precio.toFixed(2)}</div>
            ${stockTexto}
        `;

        contenedorProductos.appendChild(tarjeta);
    });

    actualizarResumen(productosFiltrados);
}

// --- Actualizar resumen de productos ---

function actualizarResumen(listaActual: Producto[]): void {
    const totalProd = listaActual.length;

    const totalStock = listaActual.reduce(
        (acc, p) => acc + Number(p.stock),
        0
    );

    const valorTotal = listaActual.reduce(
        (acc, p) => acc + (Number(p.precio) * Number(p.stock)),
        0
    );

    elemTotalProductos.textContent = totalProd.toString();
    elemTotalStock.textContent = `${totalStock} u.`;
    elemValorTotal.textContent = `$${valorTotal.toFixed(2)}`;
}

// --- Agregar producto a MySQL ---

formProducto.addEventListener("submit", async (e: Event) => {
    e.preventDefault();

    const nuevoProducto = {
        nombre: inputNombre.value.trim(),
        categoria: selectCategoria.value,
        precio: parseFloat(inputPrecio.value),
        stock: parseInt(inputStock.value, 10)
    };

    try {
        const respuesta = await fetch("http://localhost:3000/api/productos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(nuevoProducto)
        });

        if (!respuesta.ok) {
            throw new Error("No se pudo agregar el producto");
        }

        await cargarProductos();

        formProducto.reset();

        alert("Producto agregado correctamente");

    } catch (error) {
        console.log("Error al guardar el producto:", error);
        alert("Error al guardar el producto");
    }
});

// --- Eventos de los filtros ---

filtroNombre.addEventListener("input", renderizarProductos);

filtroCategoria.addEventListener("change", renderizarProductos);

filtroStock.addEventListener("change", renderizarProductos);

// --- Iniciar la aplicación ---

cargarProductos();
