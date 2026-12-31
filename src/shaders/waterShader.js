export const waterVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float wave1 = sin(pos.x * 1.6 + uTime * 1.9) * 0.035;
    float wave2 = cos(pos.z * 1.1 - uTime * 2.4) * 0.035;
    float wave3 = sin((pos.x + pos.z) * 2.5 + uTime * 3.1) * 0.015;
    pos.y += wave1 + wave2 + wave3;

    float dx = cos(pos.x * 1.6 + uTime * 1.9) * 1.6 * 0.035 + cos((pos.x + pos.z) * 2.5 + uTime * 3.1) * 2.5 * 0.015;
    float dz = -sin(pos.z * 1.1 - uTime * 2.4) * 1.1 * 0.035 + cos((pos.x + pos.z) * 2.5 + uTime * 3.1) * 2.5 * 0.015;
    vec3 perturbedNormal = normalize(vec3(-dx, 1.0, -dz));

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormal = normalize(mat3(modelMatrix) * perturbedNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const waterFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uNightMix;
  uniform vec3 uSunDir;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbmWater(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    vec2 flowUv1 = vWorldPos.xz * 0.55 + vec2(0.0, -uTime * 0.35);
    vec2 flowUv2 = vWorldPos.xz * 0.9 - vec2(uTime * 0.14, uTime * 0.5);
    float n1 = fbmWater(flowUv1 * 2.2);
    float n2 = fbmWater(flowUv2 * 2.8);
    float ripple = (n1 + n2) * 0.5;

    vec3 normal = normalize(vNormal + vec3((n1 - 0.5) * 0.28, 0.0, (n2 - 0.5) * 0.28));
    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.6);

    vec3 dayDeep = vec3(0.04, 0.24, 0.30);
    vec3 dayShallow = vec3(0.12, 0.44, 0.48);
    vec3 dayReflect = vec3(0.98, 0.74, 0.76);

    vec3 nightDeep = vec3(0.02, 0.05, 0.14);
    vec3 nightShallow = vec3(0.07, 0.14, 0.28);
    vec3 nightReflect = vec3(0.48, 0.56, 0.88);

    vec3 deepColor = mix(dayDeep, nightDeep, uNightMix);
    vec3 shallowColor = mix(dayShallow, nightShallow, uNightMix);
    vec3 reflectColor = mix(dayReflect, nightReflect, uNightMix);

    float edgeDist = min(vUv.x, 1.0 - vUv.x);
    float shallowFactor = smoothstep(0.35, 0.02, edgeDist);
    vec3 baseWater = mix(deepColor, shallowColor, clamp(shallowFactor * 0.7 + ripple * 0.35, 0.0, 1.0));

    vec3 halfDir = normalize(normalize(uSunDir) + viewDir);
    float spec = pow(max(dot(normal, halfDir), 0.0), 140.0);
    vec3 specColor = mix(vec3(1.0, 0.88, 0.68), vec3(0.86, 0.92, 1.0), uNightMix);

    float edgeFoam = smoothstep(0.09, 0.0, edgeDist) * (0.25 + 0.4 * ripple);

    vec3 finalColor = mix(baseWater, reflectColor, clamp(fresnel * 0.85, 0.0, 0.9));
    finalColor += specColor * spec * 1.4;
    finalColor = mix(finalColor, vec3(0.94, 0.96, 1.0), edgeFoam * 0.38);

    float alpha = smoothstep(0.0, 0.05, edgeDist) * 0.88;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;
