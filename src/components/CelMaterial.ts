import * as THREE from 'three';

let cachedGradientMap: THREE.DataTexture | null = null;

/**
 * Generates a crisp 4-step quantized toon ramp texture for cel-shaded 3D surfaces.
 * Uses NearestFilter to preserve hard shadow bands without blurry interpolation.
 */
export function getToonGradientMap(): THREE.DataTexture {
  if (cachedGradientMap) return cachedGradientMap;

  // 4 distinct luminance bands: deep shadow, mid-shadow, base fill, bright highlight
  const colors = new Uint8Array([
    72, 82, 98, 255,
    138, 150, 168, 255,
    218, 224, 232, 255,
    255, 255, 255, 255,
  ]);

  const texture = new THREE.DataTexture(colors, 4, 1, THREE.RGBAFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  cachedGradientMap = texture;
  return texture;
}

export function createCelMaterial(
  hexColor: string | number,
  options?: {
    transparent?: boolean;
    opacity?: number;
    emissive?: string | number;
    emissiveIntensity?: number;
  }
): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color: new THREE.Color(hexColor),
    gradientMap: getToonGradientMap(),
    transparent: options?.transparent ?? false,
    opacity: options?.opacity ?? 1.0,
    emissive: options?.emissive ? new THREE.Color(options.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: options?.emissiveIntensity ?? 0,
  });
}

export const INK_OUTLINE_MATERIAL = new THREE.MeshBasicMaterial({
  color: new THREE.Color('#11161F'),
  side: THREE.BackSide,
});
