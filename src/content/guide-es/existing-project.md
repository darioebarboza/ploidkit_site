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

## Un proyecto que todavía tiene apollo

apollo es el nombre anterior de Ploidkit. Con el binario nuevo instalado y configurado ([instalación](/es/guide/install/)):

```bash
cd my-apollo-project
ploid update
```

Pasa el proyecto a Ploidkit en un solo paso:

- las skills, los agentes y las plantillas de apollo salen de `.claude/`; los que modificaste a mano se quedan y se listan, porque seguirían cargándose junto a los del plugin: bórralos o ejecuta `ploid update --force`;
- las plantillas van a `.claude/ploid/templates/` y el manifiesto a `.claude/ploid/manifest.json`;
- el bloque de `CLAUDE.md` pasa a ser el de Ploidkit;
- `settings.json` pierde los hooks de apollo y `Bash(apollo:*)`, gana `Bash(ploid:*)` y habilita el plugin;
- `docs/PROJECT.md` y el resto de `CLAUDE.md` reciben los nombres nuevos (`/apollo-feature-dev` → `/ploid:feature-dev`);
- una ejecución o un barrido en curso sigue adelante.

Revisa el diff y haz commit. Los registros de ejecuciones anteriores conservan los nombres de apollo; `ploid report` los muestra con los de Ploidkit.

