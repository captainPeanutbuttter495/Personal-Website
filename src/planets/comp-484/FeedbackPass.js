// src/planets/comp-484/FeedbackPass.js
// Lays each new frame over what was left of the frame before. Left where it
// was and dimmed a little, the old frame is a trail behind anything that
// moves. Enlarged and turned a touch each time as well, it becomes a tunnel
// the picture falls into, and with its colours turned, the trails come out
// rainbow.
import { Pass } from "postprocessing";
import {
  HalfFloatType,
  LinearFilter,
  NoBlending,
  ShaderMaterial,
  Uniform,
  Vector2,
  WebGLRenderTarget,
} from "three";

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

const BLEND = /* glsl */ `
  uniform sampler2D tNew, tOld;
  uniform float uDecay, uZoom, uTurn, uHue, uAspect;
  uniform vec2 uCentre;
  varying vec2 vUv;

  // Turns a colour round the grey axis: red toward green toward blue.
  vec3 turnHue(vec3 color, float angle) {
    const vec3 axis = vec3(0.57735);
    float c = cos(angle), s = sin(angle);
    return color * c + cross(axis, color) * s + axis * dot(axis, color) * (1.0 - c);
  }

  void main() {
    vec3 fresh = texture2D(tNew, vUv).rgb;

    // Where this pixel was in the old frame, before it grew and turned.
    vec2 p = (vUv - uCentre) * vec2(uAspect, 1.0);
    float c = cos(uTurn), s = sin(uTurn);
    p = mat2(c, -s, s, c) * p / uZoom;
    vec2 was = uCentre + p / vec2(uAspect, 1.0);

    vec3 old = texture2D(tOld, was).rgb;
    old = max(turnHue(old, uHue), 0.0) * uDecay;

    // The brighter of the two, not the sum, so a trail can never build up
    // past what made it.
    gl_FragColor = vec4(max(fresh, old), 1.0);
  }
`;

const COPY = /* glsl */ `
  uniform sampler2D tMap;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(tMap, vUv);
  }
`;

function target() {
  return new WebGLRenderTarget(1, 1, {
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    type: HalfFloatType,
    depthBuffer: false,
    stencilBuffer: false,
  });
}

function material(fragmentShader, uniforms) {
  return new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader,
    blending: NoBlending,
    toneMapped: false,
    depthWrite: false,
    depthTest: false,
  });
}

export class FeedbackPass extends Pass {
  constructor() {
    super("FeedbackPass");

    /** Share of the old frame left after 1/60 s. 0 switches the trails off. */
    this.decay = 0.8;
    /** How much the old frame grows every 1/60 s: 1 is not at all. */
    this.zoom = 1;
    /** Radians the old frame turns every 1/60 s. */
    this.turn = 0;
    /** Radians its colours turn every 1/60 s. */
    this.hue = 0;
    /** The point it grows and turns about, on the screen. */
    this.centre = new Vector2(0.5, 0.5);
    /** Share of the screen's pixels the trails are kept at. */
    this.scale = 1;

    this.older = target();
    this.newer = target();
    this.width = 1;
    this.height = 1;
    // Nothing to lay the first frame over.
    this.fresh = true;

    this.blendMaterial = material(BLEND, {
      tNew: new Uniform(null),
      tOld: new Uniform(null),
      uDecay: new Uniform(0),
      uZoom: new Uniform(1),
      uTurn: new Uniform(0),
      uHue: new Uniform(0),
      uAspect: new Uniform(1),
      uCentre: new Uniform(this.centre),
    });
    this.copyMaterial = material(COPY, { tMap: new Uniform(null) });
    this.fullscreenMaterial = this.blendMaterial;
  }

  render(renderer, inputBuffer, outputBuffer, deltaTime) {
    // The amounts are for 1/60 s; a longer frame gets more of each, so the
    // trails are the same length whatever the frame rate.
    const frames = Math.min(Math.max(deltaTime ?? 1 / 60, 0) * 60, 4);
    const uniforms = this.blendMaterial.uniforms;
    uniforms.tNew.value = inputBuffer.texture;
    uniforms.tOld.value = this.older.texture;
    uniforms.uDecay.value = this.fresh ? 0 : Math.pow(this.decay, frames);
    uniforms.uZoom.value = Math.pow(this.zoom, frames);
    uniforms.uTurn.value = this.turn * frames;
    uniforms.uHue.value = this.hue * frames;
    uniforms.uAspect.value = this.width / this.height;
    this.fresh = false;

    this.fullscreenMaterial = this.blendMaterial;
    renderer.setRenderTarget(this.newer);
    renderer.render(this.scene, this.camera);

    this.copyMaterial.uniforms.tMap.value = this.newer.texture;
    this.fullscreenMaterial = this.copyMaterial;
    renderer.setRenderTarget(this.renderToScreen ? null : outputBuffer);
    renderer.render(this.scene, this.camera);

    // What was just drawn is the old frame next time.
    const spare = this.older;
    this.older = this.newer;
    this.newer = spare;
  }

  /** Forgets the trails, so the next frame starts clean. */
  clear() {
    this.fresh = true;
  }

  setScale(scale) {
    if (scale === this.scale) return;
    this.scale = scale;
    this.setSize(this.width, this.height);
  }

  setSize(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    const w = Math.max(1, Math.round(this.width * this.scale));
    const h = Math.max(1, Math.round(this.height * this.scale));
    this.older.setSize(w, h);
    this.newer.setSize(w, h);
    this.fresh = true;
  }

  initialize(renderer, alpha, frameBufferType) {
    if (frameBufferType === undefined) return;
    this.older.texture.type = frameBufferType;
    this.newer.texture.type = frameBufferType;
  }

  dispose() {
    this.older.dispose();
    this.newer.dispose();
    this.blendMaterial.dispose();
    this.copyMaterial.dispose();
  }
}
