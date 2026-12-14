# Problemas y qué hacer

Cada problema, con lo que ves y los pasos exactos. Cuando nada de esto encaja, `/ploid:project-compass` lee el estado del proyecto y dice qué está mal.

## El barrido se detuvo a mitad de camino

**Ves:** Claude Code se cerró, la máquina se suspendió o se alcanzó un límite de uso en medio de `/ploid:feature-dev`.

Ejecuta de nuevo el mismo comando:

```
/ploid:feature-dev F-03
```

Retoma desde la primera tarea sin construir. Una tarea que había quedado a medias puede volver `blocked` como trabada, con lo que faltaba: responde como en "Una tarea está bloqueada".

## Se alcanzó el presupuesto

**Ves:** `■ F-03 stopped: 3000000 of 3000000 output tokens spent`, y las tareas que no empezaron.

El presupuesto frena una feature desbocada. Primero mira en qué se gastó: `ploid report --feature F-03`. Si la feature simplemente es grande, sube su presupuesto en su `feature.md`:

```yaml
budget: 5M
```

y ejecuta de nuevo `/ploid:feature-dev F-03`.

## Una tarea está bloqueada

**Ves:** una tarea con `status: blocked` en el informe, con `hard-stop` o `stuck`.

- **Hard stop**: necesita tu respuesta (una decisión, una credencial, datos que se borrarían). Responde la pregunta en la sección Blocked del archivo de la tarea, o díselo a la sesión, y después: `/ploid:task-dev F-03-T-07`.
- **Stuck**: no pudo resolver algo. Dale una pista y reintenta con Sonnet: `/ploid:task-dev F-03-T-07` con tu pista; o reintenta con un modelo más potente: `/ploid:task-dev F-03-T-07 --model opus`. Nada se reintenta antes de que lo digas.

Lo mismo para un cambio: `/ploid:change-dev C-014`.

## Una tarea no puede demostrar sus criterios

**Ves:** `ploid prove F-03-T-02: NOT PROVEN` en el resultado de la tarea, o la tarea bloqueada como trabada después de varias rondas de prueba.

```bash
ploid prove F-03-T-02
```

muestra la última demostración: qué criterio no tiene prueba, qué prueba falla y cuál ya pasaba antes de la tarea (no prueba el cambio). Casi siempre el criterio pide algo que el código ya hacía: cambia su tipo a `keeps` en el archivo de la tarea y después ejecuta `/ploid:task-dev F-03-T-02`.

## El CI está en rojo

**Ves:** `ploid ci …: FAILED` al final de `/ploid:project-integrate`.

Ya registró un cambio con el error. Ejecuta lo que indica:

```
/ploid:change-dev C-031
/ploid:project-integrate
```

Para volver a leer el CI a mano: `ploid ci`; el log completo de un job fallido está en `.ploid/logs/ci-<job>.log`.

## ploid ci no encuentra un token

**Ves:** `GitHub does not show you/shop without a token`.

Haz `gh auth login`, o pon un token en el perfil de tu shell: `export GH_TOKEN=<token>`, con lectura de Actions, checks y estados de commits del repositorio. Después abre una terminal nueva y arranca Claude Code desde ahí.

## Una prueba falla a veces

**Ves:** `intermittent` en una falla, o "failed 2 of 5 alone".

```bash
ploid test --repeat 10 -- <the one-test command from CLAUDE.md>
```

lo confirma (en lugar de `<the one-test command from CLAUDE.md>`, el comando de una sola prueba que figura en `CLAUDE.md`). Es un bug, de la prueba o del código, y bloquea las versiones: la revisión lo convierte en una corrección, o `/ploid:change-dev` con el cambio que registró. Nunca le agregues un reintento ni un `sleep` para esconderlo.

## Las skills no aparecen

**Ves:** `/ploid:` no lista nada, o lista skills viejas.

```bash
ploid status
```

- `installed  no — run ploid init`, o `settings … not enabled — run ploid update`: ejecuta ese comando ahí.
- `plugin     missing or from another version — run ploid setup`: ejecuta `ploid setup` y después `/reload-plugins` en Claude Code.
- `PATH       ploid not found`: agrega la carpeta donde está `ploid` (`~/.local/bin` si lo dejó ahí el script de instalación) al `PATH` en el perfil de tu shell, abre una terminal nueva y arranca Claude Code desde ahí.

## `/ploid:feature-dev` dice que los workflows están apagados

Enciéndelos en Claude Code: `/config` → workflows (en el plan Pro empiezan apagados). Comprueba que no estén definidos ni `disableWorkflows` en tu configuración ni `CLAUDE_CODE_DISABLE_WORKFLOWS` en tu entorno.

## El disco está lleno

```bash
ploid clean
docker builder prune
```

El primero elimina lo que las pruebas dejaron en Docker; el segundo, la caché de compilación. Para que no vuelva a crecer, fija una vez el límite de la caché: [la caché de compilación de Docker](/es/guide/install/#2-la-caché-de-compilación-de-docker).

## Comprobar

```bash
ploid status
```

Todo lo que marca como faltante, modificado o desactualizado es lo que queda por arreglar.
