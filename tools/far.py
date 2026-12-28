"""Coarser triangle lists for runners that are small on the screen.

Every list points into the vertices of Ruatnec.glb, so the shape keeps its own
normals, picture coordinates and joints, and nothing but indices is added.
Run from the repo root with numpy and meshoptimizer 0.2.30a0.
Prints the numbers that `far` in dist/js/actors/actor.js holds.
"""
import ctypes as c
import json
from pathlib import Path
import struct
import numpy as np
import meshoptimizer as mo
from meshoptimizer._loader import lib

src = Path('dist/assets/models/Ruatnec.glb').read_bytes()
size = struct.unpack_from('<I', src, 12)[0]
model = json.loads(src[20:20 + size])
primitive = model['meshes'][0]['primitives'][0]

def read(i):
    a = model['accessors'][i]
    view = model['bufferViews'][a['bufferView']]
    kind = np.dtype({5121: '<u1', 5123: '<u2', 5126: '<f4'}[a['componentType']])
    width = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    start = 28 + size + view.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = view.get('byteStride', kind.itemsize * width)
    return np.ndarray((a['count'], width), kind, src, start, (stride, kind.itemsize)).copy()

part = {k: read(v) for k, v in primitive['attributes'].items()}
indices = read(primitive['indices']).ravel().astype(np.uint32)
place = part['POSITION']
count = len(place)
# Weigh joints heavily: points that move apart leave holes in a bent knee.
joints = np.zeros((count, 25), 'f4')
for k in range(4):
    np.add.at(joints, (np.arange(count), part['JOINTS_0'][:, k]), part['WEIGHTS_0'][:, k])
traits = np.hstack([part['NORMAL'], part['TEXCOORD_0'], joints]).astype('f4').copy()
weights = np.array([.1] * 3 + [1] * 2 + [1] * 25, 'f4')

# The package calls this function without telling ctypes its types.
f, u, z = c.POINTER(c.c_float), c.POINTER(c.c_uint), c.c_size_t
simplify = lib.meshopt_simplifyWithAttributes
simplify.argtypes = [u, u, z, f, z, z, f, z, f, z, c.POINTER(c.c_ubyte), z, c.c_float, c.c_uint, f]
simplify.restype = z
at = lambda a, t: a.ctypes.data_as(t)
region = part['_REGION'][:, 0]
# Belt, cloth and body lie millimetres apart at the waist. Up close they would
# show through each other in new places, so the first list keeps them as they are.
belt = region == 7
waist = belt | ((region == 6) & (place[:, 1] > place[belt, 1].min() - .02))
lists = []
for error, keep in ((.002, waist), (.004, np.zeros(count, bool))):
    keep = keep.astype('u1')
    out, reached = np.empty_like(indices), np.zeros(1, 'f4')
    n = simplify(at(out, u), at(indices, u), len(indices), at(place, f), count, 12,
                 at(traits, f), traits.shape[1] * 4, at(weights, f), len(weights), at(keep, c.POINTER(c.c_ubyte)),
                 600, error, mo.SIMPLIFY_ERROR_ABSOLUTE, at(reached, f))
    small = out[:n].copy()
    # Colours are chosen per region: no triangle may lie across two of them.
    assert reached[0] <= error and np.ptp(region[small.reshape(-1, 3)], axis=1).max() == 0
    ordered = np.empty_like(small)
    mo.optimize_vertex_cache(ordered, small, len(small), count)
    lists.append(ordered.astype('<u2'))
    print([n, error], 'triangles', n // 3, 'points', len(np.unique(small)))
np.concatenate(lists).tofile('dist/assets/models/race-far.bin')
