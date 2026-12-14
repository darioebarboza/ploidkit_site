# Empezar un proyecto nuevo

Desde un repositorio vacío (como mucho un README, una licencia y archivos ocultos) hasta la primera feature construida.

## Instalar Ploidkit en el repositorio

```bash
mkdir my-product && cd my-product && git init
ploid init
```

`init` escribe:

- `.claude/settings.json`: el plugin `ploid` habilitado en este proyecto, los comandos que las skills ejecutan sin preguntar (`docker`, `ploid` y los comandos de git que usan, nunca `git push`), y la atribución de commits de Claude Code apagada;
- `.claude/ploid/`: las plantillas de los registros y el manifiesto;
- `CLAUDE.md`: el bloque de Ploidkit, entre `<!-- ploid:start -->` y `<!-- ploid:end -->`; tus propias reglas van fuera de él;
- `docs/PROJECT.md`: el mapa del proyecto.

Haz commit de todo. Después abre Claude Code en la carpeta.

## Recorrer las etapas

Cada skill te dice cuál sigue; `/ploid:project-compass` te dice en cualquier momento dónde está el proyecto y qué ejecutar.

| Paso | Ejecuta | Obtienes |
|---|---|---|
| Investigación opcional | `/ploid:explore-solutions`, `/ploid:explore-market` | Informes con fuentes en `docs/exploration/` |
| Producto | `/ploid:product-define` | `docs/product/product.md` y decisiones `DP` |
| UX, si hay interfaz | `/ploid:ux-create` | Identidad, sistema de diseño, pantallas y un prototipo navegable en `docs/ux/` |
| Arquitectura | `/ploid:arch-define` | `docs/architecture/architecture.md`, decisiones `DT` y el entorno de desarrollo en Docker |
| Hoja de ruta | `/ploid:roadmap-plan` | `docs/features/roadmap.md`: las features en orden de construcción |
| Construir | `/ploid:feature-dev F-01` | La feature planificada, desarrollada tarea por tarea con Sonnet, revisada, verificada y cerrada, sin supervisión ([el ciclo de una feature](/es/guide/feature-cycle/)) |
| Tu control | `docs/features/F-01-*/manual-tests.md` | Una lista de una pantalla en tu idioma; márcala y ejecuta de nuevo `/ploid:feature-dev F-01` para convertir las marcas en correcciones |

Más control: `/ploid:feature-plan F-01` planifica sin construir, `/ploid:task-plan F-01-T-02` planifica una tarea y se detiene para que la revises, `/ploid:task-dev F-01-T-02` construye una tarea. Todo lo que queda fuera del plan (un bug, un ajuste, una dependencia) es `/ploid:change-dev "<qué>"`.

## Para tener en cuenta

- **Habla en tu idioma**; los archivos se escriben en inglés, salvo tus listas de control.
- **El desarrollo corre con Sonnet.** Cuando una tarea se traba, la skill te cuenta qué pasó y ofrece reintentar con Opus o Fable; nada cambia de modelo por su cuenta.
- **Todo corre en Docker.** Un hook frena cualquier herramienta en el equipo, también a través de `make`, `just`, `task` o un script del proyecto.
- **Consumo:** cada skill termina con lo que costó; `ploid report` resume `docs/agents/runs.jsonl`.
- **Restos:** `ploid clean` elimina lo que las pruebas dejaron en Docker.

