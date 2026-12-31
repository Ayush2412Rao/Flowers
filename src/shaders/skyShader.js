export const skyVertexShader = /* glsl */ `
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const skyFragmentShader = /* glsl */ `
  uniform float uTimeOfDay; // 0.0 = golden morning, 0.5 = rose sunset, 1.0 = starry night
  uniform float uTime;
  varying vec3 vWorldPosition;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y, 0.0, 1.0);

    // Morning / Golden Hour palette
    vec3 morningZenith = vec3(0.38, 0.58, 0.88);
    vec3 morningHorizon = vec3(0.98, 0.82, 0.76);

    // Sunset palette (pastel pink, peach, lavender)
    vec3 sunsetZenith = vec3(0.28, 0.20, 0.48);
    vec3 sunsetMid = vec3(0.76, 0.44, 0.62);
    vec3 sunsetHorizon = vec3(0.99, 0.71, 0.58);

    // Starry Night palette (midnight blue, soft violet glow)
    vec3 nightZenith = vec3(0.02, 0.02, 0.08);
    vec3 nightMid = vec3(0.06, 0.05, 0.16);
    vec3 nightHorizon = vec3(0.16, 0.11, 0.28);

    vec3 skyMorning = mix(morningHorizon, morningZenith, pow(h, 0.55));
    vec3 skySunset = mix(
      sunsetHorizon,
      mix(sunsetMid, sunsetZenith, smoothstep(0.15, 0.75, h)),
      smoothstep(0.0, 0.45, h)
    );
    vec3 skyNight = mix(
      nightHorizon,
      mix(nightMid, nightZenith, smoothstep(0.15, 0.8, h)),
      smoothstep(0.0, 0.45, h)
    );

    vec3 color;
    if (uTimeOfDay < 0.5) {
      color = mix(skyMorning, skySunset, smoothstep(0.0, 0.5, uTimeOfDay));
    } else {
      color = mix(skySunset, skyNight, smoothstep(0.5, 1.0, uTimeOfDay));
    }

    // Subtle warm sun/moon glow near horizon
    vec3 celestialDir = normalize(vec3(0.25, mix(0.28, 0.36, uTimeOfDay), -0.9));
    float sunDot = max(dot(dir, celestialDir), 0.0);
    vec3 glowColor = mix(vec3(1.0, 0.78, 0.58), vec3(0.82, 0.86, 1.0), smoothstep(0.5, 1.0, uTimeOfDay));
    color += glowColor * pow(sunDot, 14.0) * 0.42;

    // Twinkling stars in upper hemisphere as night falls
    float nightFactor = smoothstep(0.52, 0.95, uTimeOfDay);
    if (nightFactor > 0.01 && h > 0.04) {
      vec3 starGrid = floor(dir * 260.0);
      float s = hash(starGrid);
      if (s > 0.992) {
        float twinkle = 0.65 + 0.35 * sin(uTime * 2.5 + s * 100.0);
        float starIntensity = smoothstep(0.992, 0.999, s) * twinkle * nightFactor * smoothstep(0.04, 0.22, h);
        color += vec3(1.0, 0.95, 0.98) * starIntensity * 1.4;
      }
    }

    gl_FragColor = vec4(color, 1.0);
  }
`;
