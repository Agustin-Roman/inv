// SERVICE WORKER - INVENTORY

// Identificador de la caché
const CACHE_NAME = "inventory-cache-v1";

// Recursos necesarios para iniciar la aplicación
/* Define qué archivos se guardan. */
const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",

    // Iconos
    "./icons/icon-192.png",
    "./icons/icon-512.png",
    "./icons/icon-512-maskable.png",

    // Bootstrap
    "./vendor/bootstrap/css/bootstrap.min.css",
    "./vendor/bootstrap/js/bootstrap.bundle.min.js",

    // Bootstrap Icons
    "./vendor/bootstrap-icons/bootstrap-icons.min.css",
    "./vendor/bootstrap-icons/fonts/bootstrap-icons.woff",
    "./vendor/bootstrap-icons/fonts/bootstrap-icons.woff2",

    // SortableJS
    "./vendor/sortablejs/Sortable.min.js"
];


// INSTALACIÓN
/* Descarga y almacena los recursos. */
self.addEventListener("install", function (event) {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function (cache) {
                return cache.addAll(APP_FILES);
            })
    );

    // Activar la nueva versión sin esperar a cerrar pestañas
    self.skipWaiting();

});


// ACTIVACIÓN
/* Elimina cachés de versiones anteriores. */
self.addEventListener("activate", function (event) {

    event.waitUntil(
        caches.keys().then(function (cache_names) {

            return Promise.all(
                cache_names.map(function (cache_name) {

                    if (cache_name !== CACHE_NAME) {
                        return caches.delete(cache_name);
                    }

                })
            );

        })
    );

    // Tomar el control de las páginas abiertas
    self.clients.claim();

});


// INTERCEPTAR SOLICITUDES
/* Intercepta solicitudes y recupera recursos almacenados. */
self.addEventListener("fetch", function (event) {

    // Solo solicitudes GET del mismo origen
    if (
        event.request.method !== "GET" ||
        new URL(event.request.url).origin !== self.location.origin
    ) {
        return;
    }

    // Navegación: intentar red y recurrir a caché si falla
    if (event.request.mode === "navigate") {

        event.respondWith(
            fetch(event.request)
                .catch(function () {
                    return caches.match("./index.html");
                })
        );

        return;
    }

    // Recursos: buscar primero en caché
    event.respondWith(
        caches.match(event.request)
            .then(function (cached_response) {

                if (cached_response) {
                    return cached_response;
                }

                return fetch(event.request);

            })
    );

});
