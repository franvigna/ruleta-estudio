# Ruleta de Estudio

Aplicación web de estudio genérica y multi-materia. Una ruleta elige un tema con preguntas
pendientes, muestra una pregunta al azar y permite dar vuelta la tarjeta para consultar la
respuesta. Cada respuesta se marca como sabida o pendiente de repaso y el avance queda guardado en
el navegador.

El proyecto migra y conserva la experiencia de la ruleta original de **Programación Avanzada
(UNLaM)**, pero separa el contenido de la aplicación: agregar una materia no requiere modificar
React ni TypeScript.

Autor: Fran Vigna

## Funcionalidades

- Catálogo de materias con porcentaje de avance.
- Ruleta que excluye los temas ya completados.
- Tarjetas reversibles con preguntas y respuestas en Markdown (flashcards).
- Ejercicios interactivos: completar, definición, opción múltiple, unir columnas, reescribir,
  comprensión de lectura y práctica oral. Los de completar, definición, opción múltiple y unir se
  autocorrigen; los demás muestran una respuesta modelo para autoevaluarse.
- Selector de categoría ("Todo" o una sección): la ruleta muestra solo los temas de esa categoría.
- Marcas “Me la sabía” y “No me la sabía”, corregibles en cualquier momento.
- Racha de respuestas sabidas seguidas y récord por materia, visibles en la cabecera.
- Selección ponderada: las preguntas con más fallos tienen más oportunidades de volver a salir.
- Mazo por tema sin repeticiones inmediatas y acción “Otra de este tema”.
- Estadísticas generales, barras por tema y ranking de temas a reforzar.
- Historial de las preguntas que más costaron, ordenado por cantidad de fallos.
- Catálogo desplegable de preguntas y respuestas por tema, con filtro de refuerzo.
- Persistencia local por materia y migración automática del progreso de la versión legacy.
- Atajos de teclado y modo de animación reducida.
- Efectos visuales y sonidos sintetizados para giro, selección y autoevaluación.
- Diseño adaptable a celular, tablet y escritorio, con selector de tema claro u oscuro.
- Fallback en memoria cuando `localStorage` no está disponible.

## Requisitos y ejecución

- Node.js 20 o superior.
- npm.

```bash
npm install
npm run dev
```

La aplicación de desarrollo se sirve en <http://localhost:5733>.

Para comprobar la versión de producción:

```bash
npm run build
npm run preview
```

La vista previa se sirve en <http://localhost:4733>.

## Comandos

| Comando                       | Función                                                |
| ----------------------------- | ------------------------------------------------------ |
| `npm run dev`                 | Genera el contenido y levanta Vite.                    |
| `npm run build`               | Genera contenido, verifica TypeScript y crea `dist/`.  |
| `npm run preview`             | Sirve el build de producción.                          |
| `npm test`                    | Ejecuta las pruebas de unidad e integración.           |
| `npm run test:e2e`            | Ejecuta los flujos de Playwright (humo e Inglés).      |
| `npm run lint`                | Comprueba ESLint, accesibilidad y límites entre capas. |
| `npm run typecheck`           | Comprueba TypeScript sin emitir archivos.              |
| `npm run format`              | Formatea el repositorio con Prettier.                  |
| `npm run content:check`       | Valida materias, temas, ids y notación.                |
| `npm run content:build`       | Genera los JSON que consume la aplicación.             |
| `npm run content:new-id -- …` | Sugiere un id libre para una pregunta.                 |

## Cómo agregar una materia

1. Creá `content/materias/<id>/materia.json` y la carpeta `temas/`. El `id` debe estar en
   kebab-case.
2. Declará en `materia.json` el nombre, la descripción, el `grupo` (ver "Grupos"), las áreas y los
   temas, en el mismo orden en que deben aparecer en la ruleta. Cada área define un color principal y uno suave en formato
   `#RRGGBB`.
3. Para cada tema, creá el Markdown indicado en su campo `archivo`. El frontmatter debe identificar
   el mismo tema:

   ```markdown
   ---
   tema: estructuras-lineales
   ---
   ```

4. Agregá al menos una pregunta a cada tema.
5. Ejecutá `npm run content:check` y `npm run content:build`.
6. Ejecutá `npm test` antes de publicar.

La materia `content/materias/ejemplo-sistema-solar/` es una referencia mínima completa.

## Cómo agregar una pregunta

Primero pedí un id estable:

```bash
npm run content:new-id -- <materia> <tema> [teorica|reflexion|votacion]
```

Después agregá al Markdown del tema un bloque con esta forma:

```markdown
## ¿Qué significa que un algoritmo sea estable?

<!-- id: t1.27 | tipo: teorica | etiqueta: Tomada en parciales -->

Una respuesta escrita en **Markdown**.
```

`etiqueta` y `nota` son opcionales. Las votaciones escriben sus opciones como una lista Markdown.
No se admite LaTeX ni delimitadores `$`; la notación matemática se escribe con Unicode.

Los ids se guardan explícitamente y no deben cambiarse: son la identidad con la que se asocia el
progreso del usuario. Modificar un id equivale a crear una pregunta nueva y dejar huérfana la marca
anterior.

## Tipos de ejercicio

Cada ejercicio tiene un `tipo` (unión discriminada `Ejercicio` en `src/domain/types.ts`):

| Tipo              | Fuente   | Evaluación     | Qué hace                                        |
| ----------------- | -------- | -------------- | ----------------------------------------------- |
| `flashcard`       | Markdown | Autoevaluación | Tarjeta que se da vuelta (modelo original).     |
| `definicion`      | YAML     | Autocorrección | Definición o pista; se escribe la palabra.      |
| `completar`       | YAML     | Autocorrección | Texto con `___` por hueco y pista opcional.     |
| `opcion-multiple` | YAML     | Autocorrección | Una opción correcta; se corrige al tocarla.     |
| `unir`            | YAML     | Autocorrección | Pares al azar; "sí" solo sin errores.           |
| `reescribir`      | YAML     | Autoevaluación | Rewrite con comienzo y palabra clave.           |
| `comprension`     | YAML     | Autoevaluación | Pregunta sobre un libro con fragmento opcional. |
| `oral`            | YAML     | Autoevaluación | Pregunta, puntos clave plegados y modelo.       |

La autocorrección normaliza mayúsculas, espacios, puntuación final, comillas tipográficas y
contracciones (`don't` = `do not`; `'s` y `'d` aceptan sus lecturas posibles). La comparación vive
aislada en `src/domain/ejercicios/comparar.ts`, que distingue tres niveles:

- **exacta**: se marca sola como sabida.
- **muy parecida**: un error de tipeo en una palabra de 4 letras o más, diferencias de espacios o
  guiones, o en oraciones de 4 palabras o más una palabra cambiada, faltante o sobrante. No se
  corrige sola: se muestra la diferencia y decide el usuario con "Me la sabía / No me la sabía".
  En reescribir (autoevaluación) se avisa igual.
- **distinta**: se muestra la correcta y se ofrece "Marcar como correcta de todos modos".

El progreso sigue siendo `si` / `no` por id.

### Cómo agregar un tipo de ejercicio

1. Sumá la interfaz a la unión `Ejercicio` en `src/domain/types.ts` y su esquema zod en
   `src/content/schema.ts` (`EjercicioSchema`, `EjercicioYamlSchema` y `TIPOS_YAML`).
2. Poné la evaluación pura en `src/domain/ejercicios/evaluar.ts` (con tests) y el caso en
   `resumirEjercicio` (`src/domain/ejercicios/resumen.ts`), que usa el panel de progreso.
3. Creá `src/features/ejercicios/<tipo>/` con el componente (`PropsEjercicio`), sus estilos y un
   test de componente, y registralo en `src/features/ejercicios/registro.ts` indicando si es
   `auto` o `autoevaluacion`. TypeScript falla si un tipo queda sin registrar.
4. Si hay reglas entre campos que zod no expresa, agregalas en `chequeosSemanticos` de
   `scripts/lib/contenido-yaml.ts`.

No hace falta tocar la ruleta, la sesión ni el progreso.

## Secciones y temas en YAML

Una materia puede usar sus `areas` como **secciones** filtrables con `"filtrosPorSeccion": true` en
`materia.json`. Arriba de la ruleta aparece un selector con "Todo" y un chip por sección (la
categoría global); elegir una deja en la ruleta solo sus temas (las subcategorías). La elección se
guarda por materia en `ruleta-estudio:filtros:<materia>:v1` y las secciones que ya no existen se
ignoran.

### Cómo agregar una sección

1. Agregá un área en `materia.json` con `id`, `nombre`, `color` y `colorSuave`.
2. Creá la carpeta `content/materias/<materia>/<id-de-seccion>/`.
3. Agregá al menos un tema que use esa área.

### Cómo agregar un tema

1. Declaralo en `temas` de `materia.json`, en el lugar que ocupará en la ruleta, con
   `"archivo": "<seccion>/<tema>.yaml"`.
2. Creá el YAML:

   ```yaml
   tema: gramatica-pasiva
   ejercicios:
     - tipo: completar
       id: gramatica-pasiva-001
       consigna: Put the verb in the correct form.
       texto: The Eiffel Tower ___ in 1889.
       huecos:
         - respuestas: [was built, was completed]
           pista: build
     - tipo: opcion-multiple
       id: gramatica-pasiva-002
       enunciado: 'A: Thanks a lot! B: ___'
       opciones: ["You're welcome.", 'Yes, please.', 'I agree.']
       correcta: 0
   ```

3. Ejecutá `npm run content:check`. Si algo no cumple, el build falla indicando archivo, línea, id
   y campo (por ejemplo `gramatica/pasiva.yaml:3 (id gramatica-pasiva-001): campo "huecos": ...`).

Todos los tipos aceptan `etiqueta`, `nota` y `consigna` opcionales. Los ids siguen la regla de
siempre: se escriben a mano y no se cambian.

Inglés está dividido en dos materias del grupo `cambridge`:

- `content/materias/ingles/` (Escrito): vocabulario, preposiciones, tiempos verbales, reescribir,
  otra gramática y exchanges. 6 secciones, 33 temas y 785 ejercicios.
- `content/materias/ingles-oral/` (Oral): un tema por punto de la guía del examen oral y los
  capítulos de High Life, Low Life. 24 temas y 97 preguntas.

## Desafíos del oral

Una materia puede declarar `desafios` en `materia.json`. Cuando sale una pregunta `oral` o
`comprension`, la tarjeta suma ruletas chicas para responder con una consigna extra:

```json
"desafios": {
  "estructuras": {
    "nombre": "Estructura", "color": "#B5739D", "colorSuave": "#DDB6CF",
    "items": [{ "etiqueta": "Present perfect", "corta": "Pres. perfect", "pista": "have / has + participio" }]
  },
  "vocabulario": {
    "nombre": "Palabra", "color": "#34A874", "colorSuave": "#9AD8B8",
    "materia": "ingles", "area": "vocabulario"
  }
}
```

- `estructuras`: la ruleta de estructura (conectores y tiempos verbales). `corta` es el texto del
  sector y `pista` se muestra junto al resultado.
- `vocabulario`: el build toma las palabras de los ejercicios `definicion` del área indicada de otra
  materia (la primera respuesta de cada uno), así el vocabulario tiene una sola fuente.
- Cada tema elige su lista con `"vocabulario": "vocabulario-work"` (id de un tema de esa área) o
  `"general"` para usar todas las palabras. Sin ese campo, el tema tiene solo la ruleta de estructura.

Una referencia inexistente hace fallar `content:build` y `content:check`. El desafío no se califica
ni se guarda: la marca sigue siendo "Me la sabía" o "No me la sabía".

## Arquitectura

```text
src/
├── domain/       lógica pura y estrategias de selección
├── infra/        contenido, almacenamiento y migraciones
├── features/     catálogo, ruleta, tarjeta, ejercicios, filtros, progreso y atajos
├── app/          rutas, pantallas, providers y composición
├── shared/ui/    componentes de presentación reutilizables
├── styles/       tokens globales y hoja cuadriculada
└── content/generated/  salida generada; no se edita
content/materias/       fuente de verdad de las materias
scripts/                validación y generación del contenido
tests/e2e/              flujos en navegador (humo e Inglés)
legacy/                 versión original conservada como referencia
```

Reglas principales:

- `domain/` no depende de React, DOM, almacenamiento ni azar global.
- `features/` sólo depende del dominio, de `shared/` y de su propia feature.
- `infra/` implementa repositorios y valida el contenido.
- Sólo `app/` conoce las implementaciones concretas y compone las dependencias.
- Los colores de una materia provienen de su `materia.json`, no de componentes React.

## Persistencia y compatibilidad

El progreso multi-materia se guarda bajo `ruleta-estudio:progreso:v2` (sin cambios de formato
para los tipos nuevos: sigue siendo `si` / `no` por id). Los filtros de sección van en
`ruleta-estudio:filtros:<materia>:v1` y la racha en `ruleta-estudio:racha:<materia>:v1`
(`{version, actual, maxima}`; reiniciar el progreso también la pone en cero). Al iniciar, la composición
intenta migrar el formato legacy `ruleta-pa:progreso:v1` a la materia `programacion-avanzada`. La
clave anterior sólo se elimina después de escribir y releer correctamente el formato nuevo. Si hay
un conflicto, se conserva un respaldo.

Cuando Inglés se dividió en Escrito y Oral, `migrarInglesOralV1` movió las marcas y fallos de los
ids `orales-*` y `libro-*` de `ingles` a `ingles-oral`. Corre al iniciar, antes de la limpieza de
huérfanos, es idempotente y ante un conflicto conserva lo que ya tenía el destino.

## Puntos de extensión

- **Nueva materia:** agregar únicamente su carpeta dentro de `content/materias/` y reconstruir el
  contenido.
- **Nuevo modo de estudio:** implementar otra `EstrategiaSeleccion` en `domain/seleccion/` e
  inyectarla desde `app/composition.ts`. Repetición espaciada puede añadir metadatos al estado de la
  estrategia sin acoplar la interfaz.
- **Sincronización entre dispositivos:** implementar `ProgresoRepositorio` con una API remota y
  seleccionarlo en la composición. La UI no necesita acceder directamente a red ni almacenamiento.

## Grupos

Cada materia declara un `grupo` en `materia.json` (`"unlam"`, `"cambridge"`...). El sitio publica
cada grupo en su propia ruta y cada una muestra solo sus materias:

- `https://franvigna.github.io/ruleta-estudio/unlam/`: materias de la UNLaM.
- `https://franvigna.github.io/ruleta-estudio/cambridge/`: Inglés del Instituto Cambridge (Escrito y Oral).

La raíz no lista materias. Una materia de otro grupo se trata como inexistente, y los enlaces de la
versión anterior (`/#/materia/<id>`) redirigen al grupo de esa materia. Después de `vite build`,
`scripts/publicar-grupos.ts` copia `dist/index.html` a `dist/<grupo>/index.html`; la app deduce el
grupo de la ruta (`src/app/alcance.ts`). El progreso se guarda por sitio, así que es el mismo en
todas las rutas. Para sumar un grupo alcanza con usar un id nuevo en `materia.json`.

## Despliegue

`npm run build` produce un sitio estático en `dist/`. La elección y configuración del hosting se
mantienen separadas del código: antes de publicar hay que decidir si el proveedor soporta rewrites
de SPA. El proyecto usa actualmente `HashRouter`, compatible con hosting estático sin rewrites; si
se elige un proveedor con rewrites puede cambiarse a `BrowserRouter` y añadir la regla correspondiente.
