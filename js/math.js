// ✅ Identity matrix (4x4)
export function I() {
  return new Float32Array([
    1,0,0,0,
    0,1,0,0,
    0,0,1,0,
    0,0,0,1
  ]);
}

// ✅ Matrix multiplication (column-major)
export function mul4(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      o[c*4 + r] =
        a[0*4 + r]*b[c*4 + 0] +
        a[1*4 + r]*b[c*4 + 1] +
        a[2*4 + r]*b[c*4 + 2] +
        a[3*4 + r]*b[c*4 + 3];
    }
  }
  return o;
}

// ✅ Translation matrix
export function T(x, y, z) {
  const m = I();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

// ✅ Scaling matrix
export function S(x, y, z) {
  const m = I();
  m[0] = x;
  m[5] = y;
  m[10] = z;
  return m;
}

// ✅ Rotation around X-axis
export function Rx(a) {
  const c = Math.cos(a), s = Math.sin(a);
  const m = I();
  m[5] = c;  m[6] = s;
  m[9] = -s; m[10] = c;
  return m;
}

// ✅ Rotation around Y-axis
export function Ry(a) {
  const c = Math.cos(a), s = Math.sin(a);
  const m = I();
  m[0] = c;  m[2] = -s;
  m[8] = s;  m[10] = c;
  return m;
}

// ✅ Rotation around Z-axis
export function Rz(a) {
  const c = Math.cos(a), s = Math.sin(a);
  const m = I();
  m[0] = c;  m[1] = s;
  m[4] = -s; m[5] = c;
  return m;
}

// ✅ Camera lookAt (WebGL column-major version)
export function lookAt(eye, target, up) {
  const ex = eye[0], ey = eye[1], ez = eye[2];
  const tx = target[0], ty = target[1], tz = target[2];

  // forward (z-axis)
  let zx = ex - tx, zy = ey - ty, zz = ez - tz;
  const zl = 1 / Math.hypot(zx, zy, zz);
  zx *= zl; zy *= zl; zz *= zl;

  // right (x-axis)
  let xx = up[1]*zz - up[2]*zy;
  let xy = up[2]*zx - up[0]*zz;
  let xz = up[0]*zy - up[1]*zx;
  const xl = 1 / Math.hypot(xx, xy, xz);
  xx *= xl; xy *= xl; xz *= xl;

  // corrected up (y-axis)
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const m = new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    0,  0,  0,  1
  ]);

  const t = T(-ex, -ey, -ez);
  return mul4(m, t); // note: m * T (WebGL style)
}

// ✅ Perspective projection
export function perspective(fovDeg, aspect, near, far) {
  const f = 1 / Math.tan((fovDeg * Math.PI / 180) / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, (2 * far * near) * nf, 0
  ]);
}

// ✅ Orthographic projection
export function orthographic(left, right, bottom, top, near, far) {
  const rl = 1 / (right - left);
  const tb = 1 / (top - bottom);
  const fn = 1 / (far - near);
  return new Float32Array([
    2 * rl, 0, 0, 0,
    0, 2 * tb, 0, 0,
    0, 0, -2 * fn, 0,
    -(right + left) * rl,
    -(top + bottom) * tb,
    -(far + near) * fn,
    1
  ]);
}
