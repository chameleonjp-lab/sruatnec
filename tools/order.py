"""Reorder triangles without changing index triplets or attribute buffers.
Run from the repo root with numpy and meshoptimizer 0.2.30a0.
"""
import json
from pathlib import Path
import struct
import numpy as np
import meshoptimizer as mo

src = Path('dist/assets/models/Ruatnec.glb').read_bytes()
magic, version, length, size, chunk = struct.unpack_from('<4sIIII', src)
assert magic == b'glTF' and version == 2 and length == len(src) and chunk == 0x4e4f534a
model = json.loads(src[20:20 + size])
primitive = model['meshes'][0]['primitives'][0]
accessor = model['accessors'][primitive['indices']]
view = model['bufferViews'][accessor['bufferView']]
assert view.get('byteStride', 2) == 2 and accessor['componentType'] == 5123
assert accessor['type'] == 'SCALAR' and accessor['count'] == 73484 * 3
offset = 28 + size + view.get('byteOffset', 0) + accessor.get('byteOffset', 0)
indices = np.frombuffer(src, '<u2', accessor['count'], offset).astype(np.uint32)
ordered = np.empty_like(indices)
mo.optimize_vertex_cache(ordered, indices)
def faces(values):
    return np.sort(values.astype('<u2').view('V6'))
assert np.array_equal(faces(indices), faces(ordered))
ordered.astype('<u2').tofile('dist/assets/models/race-order.bin')
