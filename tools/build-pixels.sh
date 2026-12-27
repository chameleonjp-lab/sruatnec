#!/bin/sh
set -eu
# Zig 0.14.1, no runtime library, imported functions or shared memory.
"${ZIG:-zig}" cc -target wasm32-freestanding -nostdlib -O3 -ffp-contract=off -fno-fast-math -mnontrapping-fptoint -Wl,--no-entry -Wl,--export=__heap_base -Wl,--strip-all -o dist/js/render/pixels.wasm tools/pixels.c
