// src/planets/comp-484/formShader.js
// The geometry behind the spiral: the four patterns people report seeing,
// drawn straight onto the screen round the middle of the trip. They are
// worked out from the distance to the middle counted in doublings, so every
// pattern repeats smaller and smaller toward the middle, as a tunnel does.

export const FORM_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    // Straight onto the screen, behind everything.
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

export const FORM_FRAGMENT = /* glsl */ `
  uniform float uTime, uAmount, uAspect, uArms, uRings, uLattice, uPalette;
  uniform vec2 uCentre;
  uniform vec4 uMix; // how much of the tunnel, spiral, lattice and cobweb
  varying vec2 vUv;

  const float TURN = 6.28318531;

  vec3 spectrum(float t) {
    return 0.5 + 0.5 * cos(TURN * (t + vec3(0.0, 0.33, 0.67)));
  }

  // A thin line wherever x is a whole number.
  float line(float x, float width) {
    return 1.0 - smoothstep(0.0, width, abs(fract(x + 0.5) - 0.5));
  }

  void main() {
    vec2 p = (vUv - uCentre) * vec2(uAspect, 1.0);
    float r = length(p) + 0.0001;
    float a = atan(p.y, p.x);
    float depth = log2(r); // one less for every halving of the distance

    // Tunnel: a chequered pipe, its squares coming up out of the middle.
    float tunnel = smoothstep(
      -0.25,
      0.25,
      sin(TURN * (uRings * 0.5 * depth - uTime * 0.5)) * sin(uArms * a)
    );

    // Spiral: arms winding in to the middle, and turning.
    float arms = 0.5 + 0.5 * sin(uArms * a + TURN * uRings * 0.4 * depth - uTime * 2.0);
    float spiral = arms * arms * arms;

    // Lattice: a honeycomb, from three sets of waves crossing at 60 degrees.
    float swing = uTime * 0.07;
    vec2 q = mat2(cos(swing), -sin(swing), sin(swing), cos(swing)) * p;
    q *= uLattice * (1.0 + 0.08 * sin(uTime * 0.6));
    float waves =
      cos(q.x) +
      cos(0.5 * q.x + 0.8660254 * q.y) +
      cos(0.5 * q.x - 0.8660254 * q.y);
    float lattice = smoothstep(0.7, 1.7, waves);

    // Cobweb: spokes, and rings that sag between them.
    float sag = 0.07 * abs(sin(uArms * a));
    float cobweb = max(
      line(a / TURN * uArms * 2.0, 0.04),
      line(uRings * (depth + sag) - uTime * 0.35, 0.07)
    );

    float shape = dot(uMix, vec4(tunnel, spiral, lattice, cobweb));

    // The colours run round the spectrum going in, and drift.
    float band = uPalette + depth * 0.11 + uTime * 0.02;
    vec3 color = mix(spectrum(band), spectrum(band + 0.3), arms) * shape;

    // Nothing right in the middle, where the patterns get too fine to draw.
    color *= smoothstep(0.015, 0.12, r);

    gl_FragColor = vec4(color * uAmount, 1.0);
  }
`;
