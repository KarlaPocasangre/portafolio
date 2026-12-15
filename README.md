# Karla Pocasangre — Portafolio

Portafolio personal de **Karla Estefany Hernández Pocasangre**, desarrolladora web full-stack y estudiante de ciberseguridad en El Salvador.

Sitio estático hecho con HTML, CSS y JavaScript, sin frameworks ni dependencias de compilación.

## Características

- Intro tipo *reel* con carrusel 3D de proyectos.
- Esfera de puntos animada en canvas que reacciona al ratón.
- Vista previa flotante de proyectos al pasar sobre palabras clave.
- Proyectos con filtros, vista en cuadrícula o lista y ficha de detalle con galería.
- Retrato con filtros (original, analógica, grano, blur, puntos, duotono).
- Modo claro y oscuro, diseño responsivo y soporte para `prefers-reduced-motion`.

## Estructura

```
├── index.html        # contenido y secciones
├── css/style.css     # estilos y paleta de colores (variables en :root)
├── js/projects.js    # datos de los proyectos
├── js/main.js        # interacción y animaciones
└── img/              # retratos
```

## Ejecutar en local

```bash
python3 -m http.server 5173
```

Luego abre `http://localhost:5173`.

## Editar contenido

- **Proyectos:** `js/projects.js`. Solo se muestran los que tienen `featured: true`.
- **Colores:** variables al inicio de `css/style.css`.
- **Zona horaria e intro:** objeto `CONFIG` al inicio de `js/main.js`.

## Contacto

- GitHub: [@KarlaPocasangre](https://github.com/KarlaPocasangre)
- LinkedIn: [karlapocasangre](https://www.linkedin.com/in/karlapocasangre/)
- Correo: karlahernandezpocasangre@gmail.com
