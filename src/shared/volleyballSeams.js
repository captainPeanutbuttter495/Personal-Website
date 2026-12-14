// src/shared/volleyballSeams.js
// The seams of a volleyball, for a shader: six faces, as a cube's, each cut
// into three strips, with the strips of neighbouring faces running across
// one another. Used by the ball on the Coaching Dashboard page and by that
// planet's body in the galaxy.

export const VOLLEYBALL_GLSL = /* glsl */ `
  // 1 on a seam and 0 away from one. n is the way from the ball's middle to
  // the point; width is half a seam's width (0.03 is a fine line).
  float volleyballSeam(vec3 n, float width) {
    vec3 a = abs(n);
    vec2 face;
    if (a.x >= a.y && a.x >= a.z) face = n.yz / a.x;
    else if (a.y >= a.z) face = n.zx / a.y;
    else face = n.xy / a.z;

    // As angles, so the three strips of a face come out equally wide.
    vec2 s = atan(face) * 1.2732395;
    float strips = min(abs(s.x - 0.3333), abs(s.x + 0.3333));
    float edge = 1.0 - max(abs(s.x), abs(s.y));
    return 1.0 - smoothstep(width, width * 2.2, min(strips, edge));
  }
`;
