# Integrar y publicar

Cómo sale el trabajo de tu máquina: se sube, el CI lo comprueba y se publica como una versión.

## Antes de la primera vez

1. **Un token de GitHub para `ploid ci`.** Lee los resultados de tu CI a través de la API de GitHub. Encuentra un token por su cuenta si se cumple alguna de estas condiciones:
   - se hizo `gh auth login` en esta máquina (`gh auth status` lo confirma), o
   - git guarda tu credencial de GitHub (subes por HTTPS sin escribirla), o
   - `GH_TOKEN` está definida en tu entorno.

   Si usas SSH sin `gh`, crea un token fine-grained con lectura de Actions, estados de commits y checks del repositorio, y ponlo en el perfil de tu shell: `export GH_TOKEN=<token>`. Sin token, el push igual se hace; solo falta el informe del CI.
2. **A dónde va el trabajo.** La primera ejecución te lo pregunta una vez y lo escribe en `docs/PROJECT.md`:

   ```yaml
   branches:
     work: main        # where you commit and push
     release: main     # what you publish; the same branch for one person
   images:             # e.g. ghcr.io/you, if the services' images are published; empty: none
   ```

   `work` es donde haces commit y push; `release`, lo que publicas (para una sola persona, la misma rama); `images`, el registro si publicas las imágenes de los servicios, o vacío si no.
3. **Imágenes, solo si las publicas:** `docker login ghcr.io` (o tu registro) una vez. Ploidkit nunca maneja esa contraseña.

## Integrar

Cuando una feature o un cambio están listos, en Claude Code, en la carpeta del proyecto:

```
/ploid:project-integrate
```

Claude Code pide permiso para ejecutar `git push`: responde que sí. Ploidkit nunca permite un push sin preguntar.

Te dice qué se subió (por feature y por cambio), después espera el CI e informa:

```
ploid ci 9f8e7d6 (you/shop): PASSED — 4 checks, 4 passed
```

Cuando el CI está en rojo, explica qué falló en palabras simples, lo prueba en tu máquina y registra un cambio. Después:

```
/ploid:change-dev C-031
/ploid:project-integrate
```

## Publicar

Cuando quieras una versión:

```
/ploid:project-publish
```

Comprueba que el CI esté en verde, calcula la versión y el CHANGELOG a partir de lo hecho desde la última, ejecuta todas las suites y los scripts de aceptación, y busca secretos en los archivos. Después te muestra todo y pregunta una vez:

```
v0.4.0 (features → minor)

## v0.4.0 — 2026-12-13
### Features
- F-04 Inspection log
### Fixes and changes
- C-014 Session expired after 5 minutes (bug)

Gate: green — 4 suites, 31 integration scenarios, 4 acceptance scripts.
Next: push main and the tag v0.4.0; build and push ghcr.io/you/shop-api:0.4.0 and :latest.
Publish?
```

Responde que sí. Para usar otro número: `/ploid:project-publish --version v1.0.0`.

Si algo falla, no se crea ningún tag: las fallas se convierten en cambios, como con un CI en rojo.

## Comprobar

```bash
ploid status
git tag --list 'v*'
```

`ploid status` confirma que Ploidkit está al día; la lista de tags muestra la versión que acabas de publicar.
