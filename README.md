# Mi día - App de Rutina Diaria (PWA)

Aplicación web progresiva (PWA) ligera creada en HTML, CSS y JavaScript puro para organizar tu rutina diaria y recordar el propósito de cada actividad.

## Estructura de archivos
- `index.html`: Las 4 pantallas de la aplicación (Mi día, Nueva actividad, Aviso de inicio y Aviso de cierre).
- `styles.css`: Diseño limpio responsivo optimizado para celular.
- `app.js`: Lógica de actividades, almacenamiento en `localStorage`, repetición semanal y alertas horarias.
- `manifest.json` y `sw.js`: Configuración para instalarla como aplicación nativa en Android o iOS.

## Cómo subirla a GitHub y usarla en tu celular
1. Crea un repositorio nuevo en GitHub (ej. `mi-dia-app`) y sube todos estos archivos manteniendo la carpeta `icons/`.
2. Ve a **Settings > Pages** en tu repositorio, selecciona la rama `main` y guarda. GitHub te dará una URL (ej. `https://tu-usuario.github.io/mi-dia-app/`).
3. Abre ese enlace desde el navegador de tu celular (**Chrome** en Android o **Safari** en iPhone) y toca **"Agregar a pantalla de inicio"** / **"Instalar aplicación"**.
