// js/renderer.js

export class Renderer {
  constructor(canvas) {
    const gl =
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");

    if (!gl) {
      throw new Error("WebGL is not supported by your browser.");
    }

    this.gl = gl;
    this.meshes = {};
    this.prog = null;

    this.a_pos = null;
    this.u_M = null;
    this.u_V = null;
    this.u_P = null;
  }

  async init() {
    const gl = this.gl;

    // ----- Load shaders -----
    const vsSrc = await fetch("./shaders/basic.vert.glsl").then(r => r.text());
    const fsSrc = await fetch("./shaders/basic.frag.glsl").then(r => r.text());

    this.prog = this.createProgram(vsSrc, fsSrc);
    gl.useProgram(this.prog);

    // Attribute & uniforms
    this.a_pos = gl.getAttribLocation(this.prog, "a_pos");
    this.u_M = gl.getUniformLocation(this.prog, "u_M");
    this.u_V = gl.getUniformLocation(this.prog, "u_V");
    this.u_P = gl.getUniformLocation(this.prog, "u_P");

    // Basic GL state
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);

    // Dark arka plan
    gl.clearColor(0.02, 0.02, 0.05, 1.0);

    // World axes (0-3 units)
    this.createAxes();

    // Canvas boyutu
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    const gl = this.gl;
    const c = gl.canvas;

    const w = c.clientWidth || window.innerWidth || 800;
    const h = c.clientHeight || window.innerHeight || 600;

    c.width = w;
    c.height = h;

    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  }

  // ---------- Shader helpers ----------

  compile(type, src) {
    const gl = this.gl;
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);

    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error("Shader compile error:", gl.getShaderInfoLog(sh));
      console.log("Source:\n", src);
      gl.deleteShader(sh);
      throw new Error("Shader compilation failed.");
    }
    return sh;
  }

  createProgram(vsSrc, fsSrc) {
    const gl = this.gl;
    const vs = this.compile(gl.VERTEX_SHADER, vsSrc);
    const fs = this.compile(gl.FRAGMENT_SHADER, fsSrc);

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error("Program link error:", gl.getProgramInfoLog(prog));
      throw new Error("Program link failed.");
    }

    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return prog;
  }

  // ---------- Mesh creation ----------

  createLines(name, positions) {
    const gl = this.gl;

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    this.meshes[name] = {
      vbo,
      count: positions.length / 3,
      mode: gl.LINES
    };
  }

  createAxes() {
    // Origin merkezli X, Y, Z eksenleri (3 birim)
    const p = new Float32Array([
      // X axis
      0, 0, 0, 3, 0, 0,
      // Y axis
      0, 0, 0, 0, 3, 0,
      // Z axis
      0, 0, 0, 0, 0, 3
    ]);
    this.createLines("axes", p);
  }

  createCube(name, size = 1) {
    const gl = this.gl;
    const s = size / 2;

    // 12 üçgen, 36 vertex (pozisyon)
    const v = new Float32Array([
      // Front
      -s, -s,  s,
       s, -s,  s,
       s,  s,  s,
      -s, -s,  s,
       s,  s,  s,
      -s,  s,  s,

      // Back
      -s, -s, -s,
      -s,  s, -s,
       s,  s, -s,
      -s, -s, -s,
       s,  s, -s,
       s, -s, -s,

      // Left
      -s, -s, -s,
      -s, -s,  s,
      -s,  s,  s,
      -s, -s, -s,
      -s,  s,  s,
      -s,  s, -s,

      // Right
       s, -s, -s,
       s,  s, -s,
       s,  s,  s,
       s, -s, -s,
       s,  s,  s,
       s, -s,  s,

      // Top
      -s,  s,  s,
       s,  s,  s,
       s,  s, -s,
      -s,  s,  s,
       s,  s, -s,
      -s,  s, -s,

      // Bottom
      -s, -s,  s,
      -s, -s, -s,
       s, -s, -s,
      -s, -s,  s,
       s, -s, -s,
       s, -s,  s
    ]);

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);

    this.meshes[name] = {
      vbo,
      count: v.length / 3,
      mode: gl.TRIANGLES
    };
  }

  // ---------- Drawing ----------

  drawMesh(mesh, M, V, P) {
    if (!mesh) return;

    const gl = this.gl;

    gl.useProgram(this.prog);

    gl.uniformMatrix4fv(this.u_M, false, M);
    gl.uniformMatrix4fv(this.u_V, false, V);
    gl.uniformMatrix4fv(this.u_P, false, P);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
    gl.enableVertexAttribArray(this.a_pos);
    gl.vertexAttribPointer(this.a_pos, 3, gl.FLOAT, false, 0, 0);

    gl.drawArrays(mesh.mode, 0, mesh.count);
  }

  clear() {
    const gl = this.gl;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
}
