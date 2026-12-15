# Pensum Interactivo · Ingeniería de Sistemas · Universidad Distrital

Aplicación web para visualizar el plan de estudios de **Ingeniería de Sistemas** (plan 335) de la **Universidad Distrital Francisco José de Caldas**, marcar las materias que ya viste y seguir tu avance en créditos en tiempo real.

> Proyecto estudiantil, no oficial. Los datos fueron tomados del plan de estudios publicado por la universidad. Ante cualquier diferencia, prevalece el pensum oficial.

**Demo:** _agrega aquí el enlace de tu despliegue_

## Características

- **9 niveles** con todas las materias, mostradas como tarjetas con código, créditos, horas (TD, TC y TA) y color según su componente de formación.
- **Selector de ruta de formación** (R1 a R5). Al cambiarlo se actualizan los cursos obligatorios (niveles 6 y 7) y los electivos de ruta (niveles 8 y 9).
- **Electivos flexibles:** 4 espacios donde eliges cursos electivos de las otras rutas, sin repetir.
- **Progreso en tiempo real:** créditos vistos, faltantes y porcentaje de avance sobre los 150 créditos del plan.
- **Marcado de materias vistas**, guardado en el navegador con `localStorage`. El avance se conserva al cambiar de ruta y al recargar la página.
- **Acceso al syllabus** de cada materia desde su tarjeta.
- **Modo claro y oscuro**, que recuerda tu preferencia.
- **Diseño responsive:** columnas con scroll horizontal en escritorio y una sola columna en móvil.

### Leyenda de colores

| Componente | Color |
|---|---|
| Ciencias básicas | Cian |
| Básicas de ingeniería | Verde |
| Aplicadas de ingeniería | Morado |
| Complementario | Rojo |
| Extrínsecas | Naranja |

## Estructura del proyecto

```
├── index.html     # Estructura de la página
├── styles.css     # Estilos y temas claro/oscuro
├── app.js         # Lógica de la aplicación
└── pensum.json    # Datos: materias, rutas, electivos y enlaces
```

## Cómo ejecutarlo

La página carga `pensum.json` con `fetch()`, por lo que **no funciona abriendo `index.html` con doble clic**. Necesita un servidor local:

```bash
# Con Python
python -m http.server 8000

# o con Node
npx serve
```

Luego abre `http://localhost:8000`. También sirve la extensión **Live Server** de VS Code.

Al ser un sitio estático, se puede publicar tal cual en Vercel, GitHub Pages o Netlify.

## Cómo editar los datos

Todo el contenido está en `pensum.json`. No hace falta tocar el código.

| Clave | Contenido |
|---|---|
| `PENSUM_URL` | Enlace del botón de la universidad y de la pastilla "Plan 335" |
| `RUTAS` | Nombres de las 5 rutas de formación |
| `FIJAS` | Materias fijas por nivel: `[código, nombre, créditos, TD, TC, TA, componente]` |
| `OBL` | Cursos obligatorios de cada ruta: `[código, nombre]` |
| `ELEC` | Catálogo de electivos: `[código, nombre, ruta, periodo]` |
| `DINAMICAS` | Espacios que cambian por ruta en cada nivel |
| `SYLLABUS` | Enlaces a syllabus, con el formato `"código": "https://..."` |

Los componentes se escriben con estas claves: `cb` (ciencias básicas), `bi` (básicas de ingeniería), `ap` (aplicadas), `co` (complementario) y `ex` (extrínsecas).

**Extrínsecas:** como no tienen código propio, se les puede asignar uno (por ejemplo `EXT-I`, `EXT-II`, `EXT-III`) en `FIJAS` y usar ese mismo código en `SYLLABUS`.

**Syllabus:** una materia sin enlace queda apuntando a `#`. Si los archivos están en un almacenamiento compartido, revisa que los permisos sean de solo lectura.

## Tecnologías

HTML, CSS y JavaScript puro. Sin frameworks ni dependencias. La única fuente externa es Plus Jakarta Sans, de Google Fonts.

## Contribuir

Si encuentras un error en algún código, nombre o crédito, o quieres aportar un syllabus, abre un _issue_ o envía un _pull request_ con el cambio en `pensum.json`.

## Autor

_Tu nombre_ · Estudiante de Ingeniería de Sistemas, Universidad Distrital

## Licencia

_Define aquí la licencia del proyecto (por ejemplo, MIT)._
