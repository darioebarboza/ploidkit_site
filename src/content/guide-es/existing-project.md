# Sumar un proyecto existente

## Un proyecto con código y sin Ploidkit

```bash
cd my-existing-product
ploid init
```

En un repositorio que ya tiene código, `init` instala la configuración del plugin, las plantillas y el bloque de `CLAUDE.md`, y no toca `docs/`. Haz commit, abre Claude Code y ejecuta:

```
/ploid:project-onboard
```

Descubre cómo se construye y se prueba el proyecto, lo dockeriza, escribe `docs/RUN.md`, la arquitectura tal como está, las decisiones que puede deducir, la línea base del producto y la de las pruebas, mueve la documentación anterior a `docs/legacy/` después de extraerle lo útil, y crea `docs/PROJECT.md`. Desde ahí, todas las demás skills funcionan como en un [proyecto nuevo](/es/guide/new-project/): las mejoras pasan por `/ploid:product-define` → `/ploid:roadmap-plan` → `/ploid:feature-dev`, y el mantenimiento por `/ploid:change-dev`.
