// shaders/basic.vert.glsl

attribute vec3 a_pos;

// Uniformlar
uniform mat4 u_M;
uniform mat4 u_V;
uniform mat4 u_P;

// Ekstra: hangi çizimin olduğunu anlamak için ID geçeceğiz
uniform int u_mode; // 0=axes, 1=bezier, 2=control, 3=marker

varying vec3 v_color;

void main() {
    gl_Position = u_P * u_V * u_M * vec4(a_pos, 1.0);

    // Renk seçimi
    if (u_mode == 0) {
        // Eksenler: X=red, Y=green, Z=blue
        v_color = normalize(abs(a_pos));
    } 
    else if (u_mode == 1) {
        // Bézier eğrisi: turuncu
        v_color = vec3(1.0, 0.6, 0.1);
    } 
    else if (u_mode == 2) {
        // Kontrol poligonu: gri
        v_color = vec3(0.6, 0.6, 0.6);
    } 
    else {
        // Marker: mor
        v_color = vec3(0.8, 0.2, 1.0);
    }
}
