# Cambios y hotfixes

Un bug, un ajuste, una actualización de dependencias: cualquier cosa fuera de una feature.

## Un cambio

En Claude Code, en la carpeta del proyecto:

```
/ploid:change-dev "the session expires after 5 minutes"
```

Registra `docs/changes/C-014-….md` con lo que tiene que cumplirse cuando esté arreglado, hace que el desarrollador escriba la prueba que lo reproduce, lo arregle y lo demuestre (la prueba falla antes del arreglo y pasa después) y después lo revisa en busca de bugs. Al final te dice qué cambió y cómo se comprobó.

Un cambio ya registrado (por una revisión, una auditoría o un CI en rojo) se desarrolla por su número:

```
/ploid:change-dev C-031
```

`/ploid:project-compass` lista los cambios propuestos que esperan por ti. Cuando está listo, `/ploid:project-integrate` lo sube.

## Un hotfix

Cuando los usuarios tienen un bug y la rama de trabajo tiene features que todavía no se publicaron:

```
/ploid:change-dev --hotfix "orders with no lines crash the API"
```

1. Crea una rama `hotfix/C-xxx` a partir de lo publicado: tu rama de release o el último tag de versión.
2. El desarrollador escribe primero la prueba que falla, después el arreglo más chico, y lo demuestra; un revisor lo controla.
3. Ejecuta todas las suites, te muestra la versión, el diff y la prueba, y pregunta una vez: ¿publicar?
4. Si dices que sí, publica una versión de parche (`v0.4.1`) y lleva el arreglo de vuelta a tu rama de trabajo.

Si dices que no, la rama espera; publícala más tarde con:

```
/ploid:project-publish --hotfix C-xxx
```

## Comprobar

```bash
ploid status
git log --oneline --grep "\[C-"
```

La segunda línea lista cada cambio y cada hotfix por su número `C-`.
