// INVENTARIO


// Array principal de elementos
let items = [];

// ELEMENTOS DEL HTML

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



load_items();


/* function add_new_item() {

    // Obtener texto del input
    const name = input_new_item.value.trim();

    // No permitir elementos vacíos
    if (name === "") {
        return;
    }

    // Crear nuevo objeto
    const new_item = {
        id: Date.now(),
        name: name,
        buy: false
    };

    // Agregar al array
    items.push(new_item);

    // Guardar
    save_items();

    // Mostrar nuevamente la lista
    render_items();

    // Limpiar input
    input_new_item.value = "";

    // Volver a seleccionar el input
    input_new_item.focus();
} */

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
            buy: false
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


// CREAR FILA DE ELEMENTO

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


    // NOMBRE

    const name = document.createElement("span");

    name.textContent = item.name;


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

    container.appendChild(name);
    container.appendChild(buttons);

    row.appendChild(container);

    return row;
}


// RENDERIZAR ELEMENTOS
function render_items() {

    // Vaciar lista actual
    item_list.innerHTML = "";

    // Crear una copia y ordenar alfabéticamente
    const sorted_items = [...items].sort(function (a, b) {

        return a.name.localeCompare(
            b.name,
            "es",
            {
                sensitivity: "base"
            }
        );

    });

    // Crear una fila por cada elemento
    sorted_items.forEach(function (item) {

        const row = create_item_row(item);

        item_list.appendChild(row);

    });
}


// GUARDAR EN LOCALSTORAGE
function save_items() {

    localStorage.setItem(
        "inventario_items",
        JSON.stringify(items)
    );
}

// CARGAR DESDE LOCALSTORAGE
function load_items() {

    const saved_items = localStorage.getItem(
        "inventario_items"
    );

    // Si existen datos guardados
    if (saved_items) {
        items = JSON.parse(saved_items);
    }

    // Mostrar la lista (vacía o con lo que haya en localStorage)
    render_items();
}


// EVENTO DEL BOTÓN AGREGAR
button_add.addEventListener(
    "click",
    add_new_item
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