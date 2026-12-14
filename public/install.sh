#!/bin/sh
# Installs ploid on Linux and macOS, then the Claude Code plugin it carries.
#
#   curl -fsSL https://ploidkit.com/install.sh | sh
#
# Settings, all optional:
#   PLOID_VERSION=v0.1.0       a given version instead of the latest
#   PLOID_INSTALL_DIR=<dir>    where the binary goes (default ~/.local/bin)
#   PLOID_NO_SETUP=1           install the binary only; run `ploid setup` later
#   PLOID_BASE_URL=<url>       where to download from (default https://ploidkit.com)
#
# It downloads the archive for this system, checks it against the version's
# SHA256SUMS, and installs nothing if they differ.
set -eu

base=${PLOID_BASE_URL:-https://ploidkit.com}
base=${base%/}
dir=${PLOID_INSTALL_DIR:-${HOME:?HOME is not set}/.local/bin}
version=${PLOID_VERSION:-}

say() { printf 'ploid: %s\n' "$*"; }
fail() {
	printf 'ploid: %s\n' "$*" >&2
	exit 1
}

# fetch URL FILE: download URL to FILE, or fail.
fetch() {
	if command -v curl >/dev/null 2>&1; then
		case $1 in
		https:*) curl -fsSL --proto =https --proto-redir =https -o "$2" "$1" ;;
		*) curl -fsSL -o "$2" "$1" ;;
		esac
	elif command -v wget >/dev/null 2>&1; then
		wget -q -O "$2" "$1"
	else
		fail "needs curl or wget to download"
	fi || fail "could not download $1"
}

# sha256 FILE: print FILE's SHA-256.
sha256() {
	if command -v sha256sum >/dev/null 2>&1; then
		sha256sum "$1" | cut -d ' ' -f 1
	elif command -v shasum >/dev/null 2>&1; then
		shasum -a 256 "$1" | cut -d ' ' -f 1
	else
		fail "needs sha256sum or shasum to check the download"
	fi
}

case $(uname -s) in
Linux) os=linux ;;
Darwin) os=darwin ;;
MINGW* | MSYS* | CYGWIN*) fail "on Windows, run in PowerShell: irm $base/install.ps1 | iex" ;;
*) fail "$(uname -s) is not supported: ploid runs on Linux, macOS and Windows" ;;
esac

case $(uname -m) in
x86_64 | amd64) arch=amd64 ;;
aarch64 | arm64) arch=arm64 ;;
*) fail "$(uname -m) processors are not supported: ploid runs on amd64 and arm64" ;;
esac
# A shell under Rosetta reports x86_64 on an Apple processor: install the native binary.
if [ "$os" = darwin ] && [ "$arch" = amd64 ] && [ "$(sysctl -n sysctl.proc_translated 2>/dev/null || true)" = 1 ]; then
	arch=arm64
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
trap 'exit 130' INT TERM

if [ -z "$version" ]; then
	fetch "$base/downloads/VERSION" "$tmp/VERSION"
	version=$(tr -d ' \r\n' <"$tmp/VERSION")
fi
case $version in
v[0-9]*.[0-9]*.[0-9]*) ;;
[0-9]*.[0-9]*.[0-9]*) version=v$version ;;
*) fail "\"$version\" is not a version (vX.Y.Z)" ;;
esac

archive=ploid_${version}_${os}_${arch}.tar.gz
say "downloading ploid $version for $os/$arch"
fetch "$base/downloads/$version/$archive" "$tmp/$archive"
fetch "$base/downloads/$version/SHA256SUMS" "$tmp/SHA256SUMS"

want=$(awk -v f="$archive" '$2 == f || $2 == "*" f { print $1 }' "$tmp/SHA256SUMS")
[ -n "$want" ] || fail "SHA256SUMS of $version does not list $archive"
got=$(sha256 "$tmp/$archive")
[ "$got" = "$want" ] || fail "$archive does not match its checksum: nothing was installed"

tar -xzf "$tmp/$archive" -C "$tmp" ploid
mkdir -p "$dir" || fail "could not create $dir"
# Copy, then rename: a ploid that is running is replaced, not overwritten.
if ! { cp "$tmp/ploid" "$dir/.ploid.new" && chmod 755 "$dir/.ploid.new" && mv -f "$dir/.ploid.new" "$dir/ploid"; }; then
	fail "could not write $dir/ploid"
fi
say "installed ploid $("$dir/ploid" version) in $dir/ploid"
say "the license: $base/license"

case :$PATH: in
*:"$dir":*)
	found=$(command -v ploid || true)
	if [ -n "$found" ] && [ "$found" != "$dir/ploid" ]; then
		say "another ploid comes first on the PATH: $found. Remove it, or the hooks run that one."
	fi
	;;
*)
	# Printed for the user to paste: ~ and $PATH stay as they are.
	# shellcheck disable=SC2088,SC2016
	case ${SHELL:-} in
	*/zsh) rc='~/.zshrc' ;;
	*/bash) rc='~/.bashrc' ;;
	*) rc='~/.profile' ;;
	esac
	say "$dir is not on the PATH, and Claude Code's hooks call ploid. Add it:"
	# shellcheck disable=SC2016
	printf '\n  echo '"'"'export PATH="%s:$PATH"'"'"' >> %s && . %s\n\n' "$dir" "$rc" "$rc"
	;;
esac

if [ -n "${PLOID_NO_SETUP:-}" ]; then
	say "next: ploid setup, to install the Claude Code plugin"
	exit 0
fi
say "installing the Claude Code plugin (ploid setup)"
"$dir/ploid" setup
