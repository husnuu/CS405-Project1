// js/camera.js
import { lookAt } from './math.js';

export class OrbitCamera {
  constructor() {
    this.theta = Math.PI * 0.33; // horizontal angle
    this.phi   = Math.PI * 0.25; // vertical angle
    this.r     = 8.0;            // distance from origin
  }

  view() {
    // clamp phi to avoid flipping when near the poles
    const EPS = 1e-3;
    const phi = Math.min(Math.max(this.phi, -Math.PI/2 + EPS), Math.PI/2 - EPS);

    const ct = Math.cos(this.theta), st = Math.sin(this.theta);
    const cp = Math.cos(phi), sp = Math.sin(phi);

    const x = this.r * cp * ct;
    const y = this.r * sp;
    const z = this.r * cp * st;
    const eye = [x, y, z];

    // up vector sabit (0,1,0)
    return lookAt(eye, [0, 0, 0], [0, 1, 0]);
  }
}
