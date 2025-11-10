// js/bezier.js
export function bezierPoint(t, P0, P1, P2, P3) {
  const u = 1 - t, u2 = u * u, t2 = t * t;
  return [
    u * u2 * P0[0] + 3 * u2 * t * P1[0] + 3 * u * t2 * P2[0] + t * t2 * P3[0],
    u * u2 * P0[1] + 3 * u2 * t * P1[1] + 3 * u * t2 * P2[1] + t * t2 * P3[1],
    u * u2 * P0[2] + 3 * u2 * t * P1[2] + 3 * u * t2 * P2[2] + t * t2 * P3[2],
  ];
}

export function bezierTangent(t, P0, P1, P2, P3) {
  const u = 1 - t;
  return [
    3 * u * u * (P1[0] - P0[0]) + 6 * u * t * (P2[0] - P1[0]) + 3 * t * t * (P3[0] - P2[0]),
    3 * u * u * (P1[1] - P0[1]) + 6 * u * t * (P2[1] - P1[1]) + 3 * t * t * (P3[1] - P2[1]),
    3 * u * u * (P1[2] - P0[2]) + 6 * u * t * (P2[2] - P1[2]) + 3 * t * t * (P3[2] - P2[2]),
  ];
}

export function sampleCurve(P0, P1, P2, P3, n = 64) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const p = bezierPoint(i / n, P0, P1, P2, P3);
    out.push(p[0], p[1], p[2]);
  }
  return new Float32Array(out);
}
