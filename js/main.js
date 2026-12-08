// Simulador de stock para materiales pre-entrega-9

class Material {
    constructor(id, nombre, precio, stock) {
        this.id = id;
        this.nombre = nombre;
        this.precio = precio;
        this.stock = stock;
    }
}

const CLAVE_STORAGE = "depositoCentralMateriales";

const materialesIniciales = [
    new Material(1, "Cemento", 8500, 25),
    new Material(2, "Cal", 4200, 18),
    new Material(3, "Arena", 3500, 0),
    new Material(4, "Ladrillos", 220, 150),
    new Material(5, "Hierro", 12000, 12)
];

const datosGuardados = localStorage.getItem(CLAVE_STORAGE);
let materialesEnStock = datosGuardados !== null ? JSON.parse(datosGuardados) : (datosGuardados ?? materialesIniciales);

const formularioMaterial = document.querySelector("#form-material");
const inputNombre = document.querySelector("#input-nombre");
const inputPrecio = document.querySelector("#input-precio");
const inputStock = document.querySelector("#input-stock");
const inputBuscar = document.querySelector("#input-buscar");
const btnCargarMateriales = document.querySelector("#btn-cargar-materiales");
const contenedorMateriales = document.querySelector("#contenedor-materiales");
const mensajeFeedback = document.querySelector("#mensaje-feedback");

let cargandoOperacion = false;

function mostrarFeedback(texto) {
    mensajeFeedback.textContent = texto;
}

function renderizarMateriales(lista) {
    contenedorMateriales.innerHTML = "";

    if (lista.length === 0) {
        contenedorMateriales.innerHTML = "<p>No hay materiales para mostrar.</p>";
        return;
    }

    lista.forEach((material) => {
        const { id, nombre, precio, stock } = material;
        const estadoStock = stock > 0 ? "Stock: " + stock : "Sin stock (0)";

        contenedorMateriales.innerHTML += `
            <div class="item-material">
                <div>
                    <h3>${nombre}</h3>
                    <p>Precio: $${precio} | ${estadoStock}</p>
                </div>
                <button type="button" class="btn-eliminar" data-id="${id}">Eliminar</button>
            </div>
        `;
    });
}

function guardarYSincronizar() {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(materialesEnStock));
    renderizarMateriales(materialesEnStock);
}

function cargarCatalogoDeposito(forzarError = false) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (forzarError) {
                reject(new Error("Fallo en la carga del deposito"));
                return;
            }
            const baseActual = materialesEnStock.length > 0 ? materialesEnStock : materialesIniciales;
            resolve(baseActual);
        }, 1200);
    });
}

async function cargarMaterialesAsync(forzarError = false) {
    cargandoOperacion = true;
    if (btnCargarMateriales) {
        btnCargarMateriales.disabled = true;
    }
    mostrarFeedback("Cargando materiales...");

    try {
        const materialesCargados = await cargarCatalogoDeposito(forzarError);
        materialesEnStock = materialesCargados;
        localStorage.setItem(CLAVE_STORAGE, JSON.stringify(materialesEnStock));
        renderizarMateriales(materialesEnStock);
        mostrarFeedback(materialesEnStock.length + " materiales cargados");
    } catch (error) {
        mostrarFeedback("No se pudo procesar la operacion, intenta de nuevo.");
    } finally {
        cargandoOperacion = false;
        if (btnCargarMateriales) {
            btnCargarMateriales.disabled = false;
        }
    }
}

setTimeout(() => {
    if (!cargandoOperacion) {
        mostrarFeedback("Recordatorio del deposito: revisa los materiales sin stock.");
    }
}, 3000);

renderizarMateriales(materialesEnStock);
cargarMaterialesAsync();

if (btnCargarMateriales) {
    btnCargarMateriales.addEventListener("click", () => {
        cargarMaterialesAsync();
    });
}

formularioMaterial.addEventListener("submit", (event) => {
    event.preventDefault();

    const nombre = inputNombre.value;
    const precio = Number(inputPrecio.value);
    const stock = Number(inputStock.value);

    if (nombre === "" || inputPrecio.value === "" || inputStock.value === "") {
        mostrarFeedback("Completa nombre, precio y stock para agregar un material.");
        return;
    }

    if (isNaN(precio) || isNaN(stock) || precio < 0 || stock < 0) {
        mostrarFeedback("Ingresa valores numericos validos (mayores o iguales a 0).");
        return;
    }

    let maxId = 0;
    materialesEnStock.forEach((material) => {
        if (material.id > maxId) {
            maxId = material.id;
        }
    });

    const nuevoMaterial = new Material(maxId + 1, nombre, precio, stock);
    materialesEnStock.push(nuevoMaterial);

    guardarYSincronizar();
    mostrarFeedback("Se agrego el material \"" + nombre + "\" a la lista.");

    inputNombre.value = "";
    inputPrecio.value = "";
    inputStock.value = "";
});

inputBuscar.addEventListener("input", () => {
    const textoBuscado = inputBuscar.value?.toLowerCase() ?? "";
    const filtrados = materialesEnStock.filter((material) =>
        material.nombre?.toLowerCase().includes(textoBuscado)
    );
    renderizarMateriales(filtrados);
});

contenedorMateriales.addEventListener("click", (event) => {
    if (event.target.classList.contains("btn-eliminar")) {
        const idEliminar = Number(event.target.dataset.id);
        materialesEnStock = materialesEnStock.filter((material) => material.id !== idEliminar);

        guardarYSincronizar();
        mostrarFeedback("Material eliminado de la lista.");
    }
});