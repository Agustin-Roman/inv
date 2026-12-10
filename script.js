// INVENTARIO

// --- ESTADO ---

let items = [];
let current_sort = "created";   
let current_direction = "asc";

// CONFIGURACIÓN DE ALMACENAMIENTO

const DATA_STORAGE_KEY = "inventory_data";
const LEGACY_STORAGE_KEY = "inventory_items";

const DATA_FORMAT = "inventory";  // Identificador del formato de datos
const DATA_VERSION = 1;


// ELEMENTOS DEL DOM 

/* input una linea text area + d 1  */
const input_new_item = document.querySelector(
    'textarea[placeholder="Nuevo elemento..."]'
);

const button_add = document.querySelector(
    'button.btn-add'
);

const item_list = document.querySelector(
    '.list-group'
);

const sort_button_text = document.querySelector(
    "#sortButtonText"
);

const sort_menu = document.querySelector(
    "#sortMenu"
);

const sort_options = sort_menu.querySelectorAll(
    "[data-sort]"
);

// ELEMENTOS DEL MENÚ DE COPIAS DE SEGURIDAD

const export_json_button = document.querySelector(
    "#exportJsonButton"
);

const import_json_button = document.querySelector(
    "#importJsonButton"
);

const import_json_input = document.querySelector(
    "#importJsonInput"
);


// FUNCIONES

function add_new_item() {

    const input_text = input_new_item.value.trim();

    // No permitir input vacío
    if (input_text === "") {
        return;
    }

    /*  const names = input_text.split(/[^\p{L}\p{N}]+/u); 
    cualquier carácter que no sea una letra o número    */

    // Separar elementos usando coma o punto y coma
    const names = input_text.split(/[,;\n]/);

    names.forEach(function (name) {

        const clean_name = name.trim();

        // Ignorar elementos vacíos
        if (clean_name === "") {
            return;
        }

        const new_item = {
            id: Date.now() + Math.random(),
            name: clean_name,
            buy: false,

            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),

            custom_order: items.length
        };

        items.push(new_item);

    });

    // Guardar
    save_items();

    // Actualizar pantalla
    render_items();

    // Limpiar input
    input_new_item.value = "";

    // Volver al input
    input_new_item.focus();
}

function sort_items(items) {

    const sorted_items = [...items];

    switch (current_sort) {

        case "alphabetical":

            sorted_items.sort(function (a, b) {

                return a.name.localeCompare(
                    b.name,
                    "es",
                    {
                        sensitivity: "base"
                    }
                );

            });

            break;


        case "created":

            sorted_items.sort(function (a, b) {

                return new Date(a.created_at) -
                       new Date(b.created_at);

            });

            break;


        case "modified":

            sorted_items.sort(function (a, b) {

                return new Date(a.updated_at) -
                       new Date(b.updated_at);

            });

            break;


        case "custom":

            sorted_items.sort(function (a, b) {

                return a.custom_order -
                       b.custom_order;

            });

            break;

    }


    // Invertir solamente los ordenamientos que tienen dirección
    if (
        current_sort !== "custom" &&
        current_direction === "desc"
    ) {

        sorted_items.reverse();

    }


    return sorted_items;
}

function delete_item(id) {

    // Buscar elemento
    const item = items.find(item => item.id === id);

    if (!item) {
        return;
    }

    // Obtener elementos del modal
    const item_name = document.querySelector("#deleteItemName");
    const confirm_button = document.querySelector("#confirmDeleteButton");

    // Mostrar nombre del elemento
    item_name.textContent = `"${item.name}"`;

    // Crear modal Bootstrap
    const modal_element = document.querySelector("#deleteModal");

    const delete_modal = bootstrap.Modal.getOrCreateInstance(
        modal_element
    );

    // Evitar acumular eventos anteriores
    confirm_button.onclick = function () {

        // Eliminar elemento
        items = items.filter(function (item) {
            return item.id !== id;
        });

        // Guardar
        save_items();

        // Actualizar pantalla
        render_items();

        // Cerrar modal
        delete_modal.hide();
    };
    modal_element.onkeydown = function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            confirm_button.click();
        }
    };

    // Mostrar modal
    delete_modal.show();
}

function edit_item(id) {

    // Buscar elemento
    const item = items.find(item => item.id === id);

    if (!item) {
        return;
    }

    // Obtener elementos del modal
    const edit_input = document.querySelector("#editItemInput");
    const confirm_button = document.querySelector("#confirmEditButton");

    // Colocar nombre actual en el input
    edit_input.value = item.name;

    // Crear modal Bootstrap
    const modal_element = document.querySelector("#editModal");

    const edit_modal = bootstrap.Modal.getOrCreateInstance(
        modal_element
    );

    // Evitar acumular eventos anteriores
    confirm_button.onclick = function () {

        const new_name = edit_input.value.trim();

        // No permitir nombre vacío
        if (new_name === "") {
            edit_input.focus();
            return;
        }

        // Cambiar nombre
        item.name = new_name;
        item.updated_at = new Date().toISOString(); 

        // Guardar
        save_items();

        // Actualizar pantalla
        render_items();

        // Cerrar modal
        edit_modal.hide();
    };
    edit_input.onkeydown = function (event) {

        if (event.key === "Enter") {

            event.preventDefault();

            confirm_button.click();
        }
    };

    // Mostrar modal
    edit_modal.show();

    // Seleccionar automáticamente el texto
    modal_element.addEventListener(
        "shown.bs.modal",
        function () {
            edit_input.focus();
            edit_input.select();
        },
        { once: true }
    );
}

// CAMBIAR ESTADO DEL SWITCH
function toggle_item(id) {

    // Buscar elemento
    const item = items.find(item => item.id === id);

    if (!item) {
        return;
    }

    // Cambiar estado
    item.buy = !item.buy;

    // Guardar
    save_items();
}

function save_custom_order() {
    const rows = item_list.querySelectorAll(".inventory-item");

    rows.forEach(function (row, index) {
        const id = row.dataset.id;          // string

        const item = items.find(function (item) {
            return String(item.id) === id;  // ← comparación correcta
        });

        if (item) {
            item.custom_order = index;
        }
    });

    save_items();
}

function create_item_row(item) {

    // Contenedor de la fila
    const row = document.createElement("div");
    
    row.classList.add(
        "list-group-item",
        "bg-dark",
        "text-light",
        "border-0"
    );
    row.classList.add("inventory-item"); 

    // Identificador
    row.dataset.id = item.id;

    // Contenedor interno
    const container = document.createElement("div");

    container.classList.add(
        "d-flex",
        "justify-content-between",
        "align-items-center"
    );
    // CONTENEDOR DEL ASA Y NOMBRE
    const info = document.createElement("div");

    info.classList.add(
        "d-flex",
        "align-items-center"
    );

    // NOMBRE

    const name = document.createElement("span");

    name.textContent = item.name;

    // ASA DE ARRASTRE
    const drag_handle = document.createElement("button");

    drag_handle.classList.add("drag-handle");

    drag_handle.type = "button";
    drag_handle.title = "Arrastrar";
    drag_handle.setAttribute("aria-label", "Arrastrar elemento");
    drag_handle.textContent = "⠿";

    if (current_sort !== "custom") {
    drag_handle.style.display = "none";
    }

    // CONTENEDOR DE BOTONES

    const buttons = document.createElement("div");

    buttons.classList.add(
        "d-flex",
        "align-items-center",
        "gap-1"
    );


    // BOTÓN EDITAR
    const edit_button = document.createElement("button");

    edit_button.classList.add(
        "btn",
        "btn-sm"
    );

    edit_button.title = "Editar";

    edit_button.innerHTML = `
        <i class="bi bi-pencil-fill"></i>
    `;

    edit_button.addEventListener("click", function () {
        edit_item(item.id);
    });


    // BOTÓN ELIMINAR
    const delete_button = document.createElement("button");

    delete_button.classList.add(
        "btn",
        "btn-sm"
    );

    delete_button.title = "Eliminar";

    delete_button.innerHTML = `
        <i class="bi bi-trash-fill"></i>
    `;

    delete_button.addEventListener("click", function () {
        delete_item(item.id);
    });


    // SWITCH
    const switch_container = document.createElement("div");

    switch_container.classList.add(
        "form-check",
        "form-switch",
        "m-0"
    );


    const switch_input = document.createElement("input");

    switch_input.classList.add(
        "form-check-input"
    );

    switch_input.type = "checkbox";

    switch_input.checked = item.buy;

    switch_input.title = "Marcar para comprar";


    switch_input.addEventListener("change", function () {
        toggle_item(item.id);
    });


    // ARMAR FILA
    switch_container.appendChild(switch_input);

    buttons.appendChild(edit_button);
    buttons.appendChild(delete_button);
    buttons.appendChild(switch_container);
    
    info.appendChild(drag_handle);
    info.appendChild(name);

    container.appendChild(info);
    container.appendChild(buttons);

    row.appendChild(container);

    return row;
}

function render_items() {

    // Vaciar lista actual
    item_list.innerHTML = "";

    // Ordenar según el criterio seleccionado
    const sorted_items = sort_items(items);

    // Crear una fila por cada elemento
    sorted_items.forEach(function (item) {

        const row = create_item_row(item);

        item_list.appendChild(row);

    });
}


// GUARDAR INVENTARIO - Ahora guarda un objeto que contiene información sobre el formato y su versión, además de los elementos.

function save_items() {

    const data = {
        format: DATA_FORMAT,
        version: DATA_VERSION,
        items: items
    };

    try {

        localStorage.setItem(
            DATA_STORAGE_KEY,
            JSON.stringify(data)
        );
        
        return true;

    } catch (error) {

        console.error("Error al guardar inventario:", error);

        alert("No se pudo guardar el inventario.");
        return false;

    }

}

// CARGAR INVENTARIO

function load_items() {

    const saved_data = localStorage.getItem(
        DATA_STORAGE_KEY
    );

    // CARGAR FORMATO NUEVO

    if (saved_data !== null) {

        try {

            const data = JSON.parse(saved_data);

            if (
                data.format !== DATA_FORMAT ||
                data.version !== DATA_VERSION ||
                !Array.isArray(data.items)
            ) {
                throw new Error("Formato de inventario incompatible.");
            }

            items = data.items;

        } catch (error) {

            console.error("Error al cargar inventario:", error);

            alert(
                "No se pudo leer el inventario. " +
                "Los datos almacenados no se modificarán."
            );

            return;
        }

    }

    // MIGRAR FORMATO ANTERIOR

    else {

        const legacy_data = localStorage.getItem(
            LEGACY_STORAGE_KEY
        );

        if (legacy_data !== null) {

            try {

                const old_items = JSON.parse(legacy_data);

                if (!Array.isArray(old_items)) {
                    throw new Error("Datos anteriores inválidos.");
                }

                items = old_items;

                // Guardar en el formato nuevo
                save_items();

            } catch (error) {

                console.error("Error al migrar inventario:", error);

                alert("No se pudieron migrar los datos anteriores.");

                return;
            }

        }

    }

    // ACTUALIZAR PANTALLA

    render_items();

}

// EXPORTAR INVENTARIO A UN ARCHIVO JSON
function export_items() {

    const data = {
        format: DATA_FORMAT,
        version: DATA_VERSION,
        items: items
    };

    const json = JSON.stringify(data, null, 4);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "inventory_backup.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

// VALIDAR EL FORMATO Y LOS CAMPOS DEL INVENTARIO IMPORTADO
function validate_import_data(data) {

    if (
        data === null ||
        typeof data !== "object" ||
        data.format !== DATA_FORMAT ||
        data.version !== DATA_VERSION ||
        !Array.isArray(data.items)
    ) {
        throw new Error("El archivo no tiene un formato Inventory compatible.");
    }

    const ids = new Set();

    for (const item of data.items) {

        if (
            item === null ||
            typeof item !== "object" ||
            !Number.isFinite(item.id) ||
            typeof item.name !== "string" ||
            item.name.trim() === "" ||
            typeof item.buy !== "boolean" ||
            typeof item.created_at !== "string" ||
            Number.isNaN(Date.parse(item.created_at)) ||
            typeof item.updated_at !== "string" ||
            Number.isNaN(Date.parse(item.updated_at)) ||
            !Number.isFinite(item.custom_order)
        ) {
            throw new Error("El archivo contiene uno o más elementos inválidos.");
        }

        if (ids.has(item.id)) {
            throw new Error("El archivo contiene identificadores duplicados.");
        }

        ids.add(item.id);
    }

    return true;
}

// IMPORTAR INVENTARIO DESDE UN ARCHIVO JSON
async function import_items(file) {

    if (!file) {
        return;
    }

    try {

        const file_text = await file.text();
        const data = JSON.parse(file_text);

        validate_import_data(data);

        const confirmed = confirm(
            "Esto reemplazará el inventario actual por el contenido del archivo. ¿Querés continuar?"
        );

        if (!confirmed) {
            return;
        }

        const previous_items = items;
        items = data.items;

        if (!save_items()) {
            items = previous_items;
            return;
        }

        render_items();
        alert("Inventario importado correctamente.");

    } catch (error) {

        console.error("Error al importar inventario:", error);
        alert("No se pudo importar el archivo: " + error.message);

    } finally {

        // Permitir volver a seleccionar el mismo archivo
        import_json_input.value = "";
    }
}


function update_sort_button() {

    sort_options.forEach(function (option) {

        const is_selected =
            option.dataset.sort === current_sort;


        // Quitar flechas anteriores
        const text = option.textContent
            .replace(/ ↑| ↓/g, "")
            .trim();


        // Actualizar estado visual
        option.classList.toggle(
            "active",
            is_selected
        );


        // Si es la opción seleccionada
        if (is_selected) {

            // Personalizado no tiene dirección
            if (current_sort === "custom") {

                option.textContent = text;

                sort_button_text.textContent = text;

            }

            // Las demás opciones sí tienen dirección
            else {

                const arrow =
                    current_direction === "asc"
                        ? " ↑"
                        : " ↓";

                option.textContent =
                    text + arrow;

                sort_button_text.textContent =
                    text + arrow;
            }

        }

        // Si NO es la opción seleccionada,
        // dejarla sin flecha
        else {

            option.textContent = text;

        }

    });
}

// EVENT LISTENERS

button_add.addEventListener(
    "click",
    add_new_item
);

// EXPORTAR INVENTARIO

export_json_button.addEventListener(
    "click",
    export_items
);


// ABRIR SELECTOR DE ARCHIVOS

import_json_button.addEventListener(
    "click",
    function () {
        import_json_input.click();
    }
);


// IMPORTAR INVENTARIO

import_json_input.addEventListener(
    "change",
    function () {

        const file = import_json_input.files[0];

        if (file) {
            import_items(file);
        }

    }
);

// PERMITIR ENTER PARA AGREGAR
input_new_item.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {
            add_new_item();
        }

    }
);

sort_options.forEach(function (option) {

    option.addEventListener("click", function () {

        const selected_sort = option.dataset.sort;


        // Si se selecciona Personalizado,
        // no tiene dirección ascendente/descendente
        if (selected_sort === "custom") {

            current_sort = "custom";

        }


        // Si se vuelve a tocar la opción que ya está seleccionada,
        // invertir el orden
        else if (selected_sort === current_sort) {

            if (current_direction === "asc") {

                current_direction = "desc";

            } else {

                current_direction = "asc";

            }

        }


        // Si se selecciona una opción diferente,
        // comenzar siempre desde el orden original
        else {

            current_sort = selected_sort;
            current_direction = "asc";

        }


        // Guardar configuración
        localStorage.setItem(
            "inventario_sort",
            current_sort
        );

        localStorage.setItem(
            "inventario_sort_direction",
            current_direction
        );


        // Actualizar botón y menú
        update_sort_button();

        
        // Activar el arrastre únicamente en modo Personalizado
        sortable_instance.option("disabled", current_sort !== "custom");

        // Actualizar lista
        render_items();

    });

});



// INICIALIZACIÓN

const saved_sort = localStorage.getItem(
    "inventario_sort"
);
const saved_direction = localStorage.getItem(
    "inventario_sort_direction"
);

if (saved_sort) {
    current_sort = saved_sort;
}
if (saved_direction) {
    current_direction = saved_direction;

}

// CONFIGURAR ARRASTRE PERSONALIZADO CON SORTABLEJS
const sortable_instance = Sortable.create(item_list, {
    animation: 150,
    handle: ".drag-handle",
    draggable: ".inventory-item",
    disabled: current_sort !== "custom",

    // Mantener presionado antes de iniciar el arrastre
    delay: 300,
    delayOnTouchOnly: false,
    touchStartThreshold: 5,

    // Mismo mecanismo de arrastre en mouse y pantallas táctiles
    forceFallback: true,
    fallbackTolerance: 4,
    fallbackOnBody: true,

    ghostClass: "sortable-ghost",
    chosenClass: "sortable-chosen",
    dragClass: "sortable-drag",

    onEnd: function () {
        save_custom_order();
    }
});


update_sort_button();

load_items();


// REGISTRAR SERVICE WORKER

if ("serviceWorker" in navigator) {

    window.addEventListener("load", function () {

        navigator.serviceWorker.register("./service-worker.js")
            .then(function (registration) {

                console.log(
                    "Service Worker registrado correctamente:",
                    registration.scope
                );

            })
            .catch(function (error) {

                console.error(
                    "Error al registrar Service Worker:",
                    error
                );

            });

    });

}