# Instalación

Una vez por máquina. El equipo solo necesita **Docker** y **Claude Code** (2.1.323 o posterior); `ploid` es un único binario que trae el plugin de Claude Code.

## 1. El binario y el plugin

**Linux y macOS:**

```bash
curl -fsSL https://ploidkit.com/install.sh | sh
```

**Windows** (PowerShell):

```powershell
irm https://ploidkit.com/install.ps1 | iex
```

El script descarga el binario para tu sistema, lo compara con el `SHA256SUMS` de la versión (si no coinciden, no instala nada), lo deja en `~/.local/bin` (en Windows, en `%LOCALAPPDATA%\Programs\ploid`, que agrega a tu `PATH`) y después ejecuta `ploid setup`.

`ploid setup` extrae el plugin `ploid` en la carpeta de Ploidkit (`~/.config/ploidkit/` en Linux), lo registra en Claude Code como el marketplace `ploidkit` e instala el plugin apagado. Si `claude` todavía no está en el `PATH`, muestra los comandos para que los ejecutes después. El plugin se enciende solo en los proyectos donde ejecutas `ploid init`: en cualquier otro proyecto, `/plugin` lo muestra instalado y desactivado.

La carpeta del binario tiene que estar en el `PATH`, porque los hooks del plugin llaman a `ploid`. Si no lo está, el script muestra la línea que hay que agregar a la configuración de tu shell. Compruébalo en una terminal nueva: `ploid version`.

Opciones del script, como variables de entorno:

| Variable | Qué hace |
|---|---|
| `PLOID_VERSION=v0.1.0` | instala esa versión en lugar de la última |
| `PLOID_INSTALL_DIR=<carpeta>` | deja el binario en esa carpeta |
| `PLOID_NO_SETUP=1` | instala solo el binario; `ploid setup` lo ejecutas tú |

Por ejemplo: `curl -fsSL https://ploidkit.com/install.sh | PLOID_VERSION=v0.1.0 sh`.

### A mano

En [Descargas](https://ploidkit.com/es/download/) están los archivos de cada versión: `ploid_<versión>_<sistema>_<procesador>.tar.gz` (`.zip` en Windows) y `SHA256SUMS`. Comprueba el archivo, deja `ploid` en tu `PATH` y ejecuta `ploid setup`:

```bash
grep linux_amd64.tar.gz SHA256SUMS | sha256sum -c -     # macOS: shasum -a 256 -c -
tar -xzf ploid_v0.1.0_linux_amd64.tar.gz ploid
install -m 755 ploid ~/.local/bin/ploid
ploid setup
```

### El plugin como zip

`ploid-plugin_<versión>.zip`, en la misma página, es el plugin solo, para una aplicación que instala plugins de Claude Code desde un zip. `ploid setup --zip <archivo>` genera el mismo zip desde el binario. Los hooks del plugin igual llaman a `ploid`, así que el binario también tiene que estar instalado.

## 2. La caché de compilación de Docker

Cada tarea reconstruye imágenes, y sin un límite la caché de BuildKit creció de 2 a 4 GB por hora durante un barrido. `ploid clean` se ocupa de contenedores, imágenes y volúmenes; la caché de compilación es trabajo del daemon de Docker. Agrega este bloque a `/etc/docker/daemon.json` una vez (en Docker Desktop: Settings → Docker Engine):

```json
{
  "builder": {
    "gc": {
      "enabled": true,
      "defaultReservedSpace": "5GB",
      "policy": [
        { "maxUsedSpace": "1GB", "keepDuration": "48h", "filter": ["type=source.local"] },
        { "reservedSpace": "5GB", "maxUsedSpace": "15GB", "keepDuration": "168h" },
        { "reservedSpace": "5GB", "minFreeSpace": "30GB", "maxUsedSpace": "25GB", "all": true }
      ]
    }
  }
}
```

1. Los contextos de compilación, que se envían de nuevo en cada build, se guardan hasta 1 GB y 48 horas.
2. La caché sin uso durante una semana se recorta a 15 GB.
3. La caché completa nunca pasa de 25 GB, y se recorta más mientras el disco tenga menos de 30 GB libres; siempre se guardan 5 GB para que los builds sigan siendo rápidos.

Ajusta los números al disco: el tope en un 10 % del disco, el mínimo libre en un 15 %. Comprueba el archivo con `sudo dockerd --validate --config-file /etc/docker/daemon.json` y después ejecuta `sudo systemctl restart docker`, que detiene los contenedores en marcha: hazlo cuando no haya un barrido ni una prueba manual en curso. `docker builder prune` libera la caché en el momento.

## 3. Inteligencia de código (opcional, recomendada)

Un servidor de lenguaje permite que los agentes encuentren código por símbolo y vean al instante los errores de tipos de sus propias ediciones, en lugar de releer archivos. Es lo único que Ploidkit instala fuera de Docker, porque Claude Code lo inicia en el equipo y solo lee código. Una vez por máquina, para cada lenguaje que usen tus proyectos:

| Lenguaje | Binario en el equipo | Plugin |
|---|---|---|
| Go | `go install golang.org/x/tools/gopls@latest` | `gopls-lsp` |
| TypeScript, JavaScript | `npm install -g typescript-language-server typescript` | `typescript-lsp` |
| Python | `npm install -g pyright` | `pyright-lsp` |
| Rust | `rustup component add rust-analyzer` | `rust-analyzer-lsp` |
| Java | `jdtls`, de Eclipse JDT.LS | `jdtls-lsp` |

Comprueba que el binario esté en el `PATH` (`which gopls`) y después, dentro de Claude Code, una línea por lenguaje:

```
/plugin install gopls-lsp@claude-plugins-official
```

Para comprobar que funciona, pídele a Claude que introduzca un error de tipos en un archivo de ese lenguaje y lo corrija: una línea `Found N new diagnostic issues` debajo de la edición significa que el servidor arrancó; si no, `/plugin`, pestaña **Errors**, nombra el binario que falta. `/ploid:arch-define` y `/ploid:project-onboard` te dicen cuáles necesita un proyecto. Más en la [guía de inteligencia de código](https://code.claude.com/docs/en/plugins/code-intelligence) de Claude Code.

## Actualizar

Ejecuta de nuevo el comando de instalación: reemplaza el binario por la última versión. Después ejecuta `ploid update` en cada proyecto. El plugin se actualiza solo: la siguiente sesión de Claude Code extrae el nuevo y te pide ejecutar `/reload-plugins`.

## Desinstalar

```bash
claude plugin uninstall ploid@ploidkit --scope user
claude plugin marketplace remove ploidkit
rm ~/.local/bin/ploid
rm -rf ~/.config/ploidkit      # macOS: ~/Library/Application\ Support/ploidkit; Windows: %AppData%\ploidkit
```

Los proyectos conservan sus documentos; `.claude/ploid/` y el bloque de Ploidkit en `CLAUDE.md` se pueden borrar a mano.

## Comprobar

`ploid status`, dentro de un proyecto, muestra la versión del binario, si el plugin de esta máquina está al día, si Claude Code lo tiene encendido en esa carpeta, la versión instalada en el proyecto y cualquier archivo de Ploidkit modificado a mano.

## Licencia

Instalar o usar Ploidkit implica aceptar su [licencia](https://ploidkit.com/es/license/): uso libre para tus propios proyectos, personales o comerciales; no se puede copiar, redistribuir ni modificar, salvo los archivos que instala en tus proyectos, que son tuyos para cambiar.
