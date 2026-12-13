// src/planets/comp-484/spiralShader.js
// The particle spiral's shader. A particle is born at the core and flies out
// to its own point on a sphere, slowly at first and then faster, corkscrewing
// as it goes and fading as it nears the end. Then it starts again.

export const SPIRAL_VERTEX = /* glsl */ `
  attribute float aOffset; // where in its flight a particle starts, 0 to 1
  attribute vec3 aColor;

  uniform float uTime, uCycle, uTwist, uPulse, uDepth;
  uniform float uSize, uScale, uMaxPixels;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float flight = fract(aOffset + uTime / uCycle);
    float gone = flight * flight; // slow away from the core, then fast

    float angle = gone * uTwist;
    vec3 place = vec3(
      position.x * gone + sin(angle) * uPulse,
      position.y * gone + cos(angle) * uPulse,
      position.z * gone * uDepth
    );

    vColor = aColor;
    vAlpha = (1.0 - flight) * 2.0;

    vec4 mv = modelViewMatrix * vec4(place, 1.0);
    gl_PointSize = min(uSize * uScale / max(-mv.z, 0.001), uMaxPixels);
    gl_Position = projectionMatrix * mv;
  }
`;

export const SPIRAL_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // A soft round dot: solid in the middle, gone at the rim.
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float soft = d < 0.3
      ? mix(1.0, 0.8, d / 0.3)
      : d < 0.7
        ? mix(0.8, 0.3, (d - 0.3) / 0.4)
        : mix(0.3, 0.0, clamp((d - 0.7) / 0.3, 0.0, 1.0));

    gl_FragColor = vec4(vColor, soft * vAlpha);
  }
`;
