# El ciclo de una feature

Qué haces y qué ves mientras se construye una feature, desde la hoja de ruta hasta tu lista de control.

## Antes de la primera feature

`/ploid:feature-dev` necesita los workflows de Claude Code. Vienen encendidos, salvo en el plan Pro, donde se encienden en `/config`; `disableWorkflows` en tu configuración o `CLAUDE_CODE_DISABLE_WORKFLOWS` en tu entorno los apagan. Si están apagados, `/ploid:feature-dev` lo dice y se detiene antes de cambiar nada.

Una vez por proyecto, si quieres un presupuesto distinto del predeterminado, en `docs/PROJECT.md`:

```yaml
feature_dev:
  budget: 3M        # output tokens one feature's workflow may spend; 0 = no limit
```

`budget` son los tokens de salida que puede gastar el workflow de una feature; `0` es sin límite.

## 1. Iniciarla

En Claude Code, en la carpeta del proyecto:

```
/ploid:feature-dev F-03
```

Agrega `--confirm-tasks` para ver y aprobar la lista de tareas antes de construir nada, o `--until F-05` para encadenar features. Sin una feature, toma la siguiente de la hoja de ruta.

Si la feature todavía no tiene tareas, la sesión primero la planifica. Después muestra una línea y arranca el workflow:

```
▶ F-03 — Inspection log: 9 tasks to develop, budget 3M output tokens
```

Si Claude Code pregunta si ejecutar el workflow `ploid:feature-sweep`, responde que sí y "no volver a preguntar": `ploid init` ya lo permite, así que esto solo pasa en un proyecto instalado antes de que existiera el workflow (ahí ejecuta `ploid update`).

## 2. Dejarla correr

No se te pregunta nada más hasta que la feature se cierra. Puedes cerrar la tapa de la laptop solo si la máquina sigue funcionando; si Claude Code se detiene, ejecutar el mismo comando retoma desde la primera tarea sin terminar.

Para seguirla, escribe `/workflows` y elige la ejecución: cada fase, cada agente y una línea por tarea cuando empieza y cuando termina.

```
Develop   ▶ F-03-T-01 — inspection table and migration
          ✓ F-03-T-01 built in 14 min
          ▶ F-03-T-02 — create an inspection from the form
          ...
Verify    ◆ F-03 checks — suite 2 failures, acceptance 7/8, review 5 findings
Triage    3 fix tasks, 1 proposed change, 1 rejected
Fix       ▶ F-03-T-10 — fix duplicate inspection returning 500
Recheck   ...
```

Qué pasa, en orden:

| Fase | Quién | Qué |
|---|---|---|
| Develop | `ploid:developer`, uno por tarea, con Sonnet | Planifica, programa, prueba y hace commit de cada tarea. Una tarea que no puede terminar queda `blocked` con la pregunta o con lo que falló; las tareas que dependen de ella esperan, las demás siguen |
| Verify | `ploid:reviewer`, `ploid:checker`, `ploid:tester` | Al mismo tiempo: la revisión del diff de toda la feature; todas las suites y todos los escenarios de integración; el script de aceptación y tu lista de control |
| Triage | `ploid:triager` | Convierte lo que encontraron en tareas de corrección de la feature, cambios propuestos para más adelante, o rechazos con su motivo |
| Fix | `ploid:developer` | Desarrolla las tareas de corrección |
| Recheck | `ploid:checker` | Vuelve a ejecutar solo lo que tocaron las correcciones y el script de aceptación |

Después la sesión escribe o actualiza `docs/RUN.md`, limpia Docker (`ploid clean`), cierra la feature y muestra:

```
■ F-03 done — 12/12 tasks, suite green, acceptance 8/8, review: 3 fixes, USD 41 (API rates), 1.2M of 3M output tokens
```

## 3. Leer el informe

Al final, la sesión te cuenta, por feature:

- qué funciona ahora;
- las **tareas bloqueadas**, con su pregunta o lo que salió mal, y el comando para reintentar una trabada con otro modelo (`/ploid:task-dev F-03-T-07 --model opus`); nada se reintenta antes de que lo digas;
- las decisiones que tomó por ti, ya aplicadas;
- qué corrigió la revisión y qué dejó como cambios propuestos;
- el costo de cada feature.

Para responder la pregunta de una tarea bloqueada, escribe la respuesta en la sección Blocked del archivo de la tarea o díselo a la sesión, y después ejecuta `/ploid:task-dev F-03-T-07`.

## 4. Controlarla, cuando quieras

Tu lista de control es `docs/features/F-03-<slug>/manual-tests.md`: una pantalla, en tu idioma, de 3 a 8 cosas para mirar.

```bash
scripts/mt.sh up f03      # starts everything built so far, with demo data, and prints where to open it
scripts/mt.sh down        # removes everything it started
```

`up` levanta todo lo construido hasta ahora, con datos de demostración, y te dice dónde abrirlo; `down` elimina todo lo que levantó.

Marca cada punto, o cambia una decisión escribiendo otra opción. Después:

```
/ploid:feature-dev F-03
```

Convierte los puntos fallidos y las decisiones cambiadas en correcciones, las desarrolla y actualiza la lista. La siguiente feature nunca espera por esto.

## Si se detuvo por el presupuesto

```
■ F-03 stopped — 3.0M of 3M output tokens spent; F-03-T-08 and F-03-T-09 not started
```

El presupuesto frena una feature que está costando mucho más de lo que debería: una tarea en bucle, una suite que nunca pasa. Lee el motivo en el informe y después sube el presupuesto de esa feature, en su `feature.md`:

```yaml
budget: 5M
```

y ejecuta de nuevo `/ploid:feature-dev F-03` (sigue desde la primera tarea sin construir), o primero corrige lo que salió mal. `ploid report --feature F-03` muestra lo que gastó cada agente y cada tarea, y el presupuesto.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| La feature y sus tareas | `docs/features/F-03-<slug>/` |
| La revisión, clasificada | `docs/features/F-03-<slug>/review.md` |
| Tu lista de control | `docs/features/F-03-<slug>/manual-tests.md` |
| El script de aceptación | `tests/acceptance/F-03.sh` |
| Cómo ejecutar el sistema | `docs/RUN.md` |
| Cuánto costó | `ploid report --feature F-03` |
| La salida de las últimas pruebas | `.ploid/logs/` (sin commit) |
| Dónde está el proyecto | `/ploid:project-compass` |

Por último, `ploid status` comprueba la instalación: el plugin, la versión y el binario en el `PATH`.
