export const vertexShader = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const fragmentShader = /* glsl */ `
precision highp float;

uniform float u_time;
uniform vec2 u_mouse;
uniform vec2 u_resolution;

// Noise: turn any 2D coordinate into a repeatable pseudo-random value in 0..1.
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

// Smoothly blend random corner values to make soft 2D value noise.
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Stack 3 layers of noise (fbm) so the aurora has both broad waves and fine ripples.
float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 3; i++) {
    value += amp * noise(p);
    p *= 2.0;
    amp *= 0.5;
  }
  return value;
}

void main() {
  // UV setup: map pixel coordinates to 0..1, center at 0, and fix aspect ratio.
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 p = uv - 0.5;
  p.x *= u_resolution.x / u_resolution.y;

  // Mouse influence: gently lean the aurora field toward the cursor.
  vec2 mouseOffset = u_mouse - 0.5;
  mouseOffset.x *= u_resolution.x / u_resolution.y;
  p -= mouseOffset * 0.22;

  // Flow: drift two layered noise waves slowly over time to form soft aurora bands.
  float t = u_time * 0.12;
  float wave1 = fbm(vec2(p.x * 1.4 + t, p.y * 2.2 - t * 0.6));
  float wave2 = fbm(vec2(p.x * 2.1 - t * 0.8 + wave1 * 0.8, p.y * 1.6 + t * 0.4));
  float band = smoothstep(0.25, 0.85, wave2);
  float verticalFade = smoothstep(-0.6, 0.2, p.y) * (1.0 - smoothstep(0.15, 0.75, p.y));
  float aurora = band * (0.45 + 0.55 * verticalFade);

  // Color mixing: blend teal, green, and a violet accent over the deep navy base.
  vec3 navy = vec3(0.020, 0.043, 0.102);   // #050b1a
  vec3 teal = vec3(0.078, 0.722, 0.651);   // #14b8a6
  vec3 green = vec3(0.204, 0.827, 0.600);  // #34d399
  vec3 violet = vec3(0.545, 0.361, 0.965); // #8b5cf6
  vec3 ribbon = mix(teal, green, smoothstep(0.35, 0.8, wave1));
  ribbon = mix(ribbon, violet, smoothstep(0.65, 0.95, wave2) * 0.35);
  vec3 color = mix(navy, ribbon, aurora * 0.62);

  // Output: write the final opaque pixel color.
  gl_FragColor = vec4(color, 1.0);
}
`;
