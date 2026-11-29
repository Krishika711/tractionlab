import * as THREE from 'three';

export interface CountryGeoPoint {
  code: string;
  lat: number;
  lon: number;
  coordLabel: string;
  demandScore: number;
  wtpScore: number;
  growthPct: number;
  confidencePct: number;
}

export const COUNTRY_GEO_POINTS: Record<string, CountryGeoPoint> = {
  IN: {
    code: 'IN',
    lat: 20.59,
    lon: 78.96,
    coordLabel: '20.59° N, 78.96° E',
    demandScore: 94,
    wtpScore: 68,
    growthPct: 24,
    confidencePct: 95,
  },
  US: {
    code: 'US',
    lat: 39.83,
    lon: -98.58,
    coordLabel: '39.83° N, 98.58° W',
    demandScore: 91,
    wtpScore: 96,
    growthPct: 18,
    confidencePct: 95,
  },
  GB: {
    code: 'GB',
    lat: 54.0,
    lon: -2.0,
    coordLabel: '54.00° N, 2.00° W',
    demandScore: 84,
    wtpScore: 89,
    growthPct: 18,
    confidencePct: 91,
  },
  DE: {
    code: 'DE',
    lat: 51.16,
    lon: 10.45,
    coordLabel: '51.16° N, 10.45° E',
    demandScore: 86,
    wtpScore: 90,
    growthPct: 8,
    confidencePct: 92,
  },
  SG: {
    code: 'SG',
    lat: 1.35,
    lon: 103.82,
    coordLabel: '1.35° N, 103.82° E',
    demandScore: 88,
    wtpScore: 92,
    growthPct: 32,
    confidencePct: 93,
  },
  JP: {
    code: 'JP',
    lat: 36.2,
    lon: 138.25,
    coordLabel: '36.20° N, 138.25° E',
    demandScore: 72,
    wtpScore: 86,
    growthPct: 8,
    confidencePct: 78,
  },
  BR: {
    code: 'BR',
    lat: -14.24,
    lon: -51.93,
    coordLabel: '14.24° S, 51.93° W',
    demandScore: 69,
    wtpScore: 46,
    growthPct: 24,
    confidencePct: 76,
  },
  CA: {
    code: 'CA',
    lat: 56.13,
    lon: -106.35,
    coordLabel: '56.13° N, 106.35° W',
    demandScore: 81,
    wtpScore: 88,
    growthPct: 18,
    confidencePct: 90,
  },
  AU: {
    code: 'AU',
    lat: -25.27,
    lon: 133.77,
    coordLabel: '25.27° S, 133.77° E',
    demandScore: 82,
    wtpScore: 91,
    growthPct: 18,
    confidencePct: 91,
  },
  FR: {
    code: 'FR',
    lat: 46.23,
    lon: 2.21,
    coordLabel: '46.23° N, 2.21° E',
    demandScore: 74,
    wtpScore: 71,
    growthPct: 8,
    confidencePct: 80,
  },
};

export const GLOBE_CONNECTIONS: Array<[string, string]> = [
  ['US', 'GB'],
  ['GB', 'DE'],
  ['DE', 'IN'],
  ['IN', 'SG'],
  ['SG', 'JP'],
  ['SG', 'AU'],
  ['US', 'CA'],
  ['US', 'BR'],
  ['FR', 'DE'],
];

/**
 * Converts geographic latitude/longitude (degrees) to a 3D point on a sphere.
 * Matches Three.js SphereGeometry equirectangular UV mapping.
 */
export function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

// Simplified continent polygons in [lon, lat] for crisp procedural fallback Earth textures
const CONTINENT_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [
    [-168, 65], [-160, 71], [-135, 70], [-120, 74], [-95, 74], [-80, 70],
    [-65, 62], [-54, 52], [-66, 44], [-75, 35], [-81, 25], [-84, 30],
    [-90, 29], [-97, 26], [-96, 19], [-88, 21], [-84, 11], [-78, 8],
    [-85, 10], [-93, 15], [-105, 20], [-110, 24], [-117, 32], [-124, 40],
    [-125, 49], [-136, 58], [-152, 60], [-164, 55],
  ],
  // Greenland
  [
    [-55, 60], [-42, 60], [-22, 70], [-18, 81], [-45, 83], [-68, 77], [-58, 68],
  ],
  // South America
  [
    [-78, 9], [-71, 12], [-61, 10], [-50, 1], [-35, -6], [-38, -14],
    [-40, -22], [-48, -28], [-54, -34], [-62, -41], [-67, -53], [-73, -54],
    [-75, -45], [-72, -33], [-70, -18], [-77, -12], [-81, -5], [-79, 2],
  ],
  // UK & Ireland
  [
    [-6, 50], [1.8, 51], [1.5, 53], [-2, 58], [-6, 58], [-6, 54],
  ],
  [
    [-10, 52], [-6, 52], [-6, 55], [-10, 54],
  ],
  // Continental Europe
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58],
    [5, 61], [15, 69], [28, 71], [32, 69], [28, 60], [21, 55], [26, 52],
    [30, 46], [28, 41], [23, 37], [18, 40], [15, 38], [12, 44], [6, 43],
    [3, 42], [-5, 36],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [25, 32], [33, 31],
    [43, 12], [51, 12], [49, 4], [41, -2], [40, -11], [35, -20], [32, -28],
    [26, -34], [18, -35], [15, -26], [12, -16], [9, -2], [9, 4], [2, 6],
    [-8, 5], [-16, 11],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -15], [49, -12], [44, -17],
  ],
  // Asia + Middle East + India
  [
    [27, 41], [36, 37], [35, 31], [43, 13], [55, 17], [59, 22], [50, 29],
    [56, 26], [62, 25], [68, 23], [73, 19], [77, 8], [80, 14], [86, 20],
    [90, 22], [96, 16], [99, 8], [103, 1.3], [105, 10], [109, 13], [108, 21],
    [114, 22], [121, 25], [122, 31], [120, 36], [126, 35], [129, 36], [131, 42],
    [140, 46], [142, 54], [155, 51], [163, 60], [176, 66], [165, 70], [135, 72],
    [105, 76], [85, 73], [68, 70], [58, 69], [42, 66], [32, 69], [30, 58],
    [35, 50], [42, 44], [36, 42],
  ],
  // Japan
  [
    [130, 31], [133, 33], [137, 35], [141, 38], [145, 44], [141, 45], [139, 40], [135, 36], [131, 34],
  ],
  // Indonesia / Philippines islands
  [
    [96, 5], [104, 1], [106, -6], [114, -8], [116, -7], [108, -2], [101, 2],
  ],
  [
    [109, 1], [117, 6], [118, -2], [111, -3],
  ],
  [
    [120, 14], [123, 18], [126, 8], [122, 7],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [141, -17], [143, -11],
    [149, -20], [153, -28], [150, -37], [141, -38], [136, -35], [129, -32],
    [122, -34], [115, -34], [113, -26],
  ],
  // New Zealand
  [
    [167, -46], [173, -41], [178, -37], [175, -35], [172, -41], [166, -45],
  ],
];

// City light hubs [lon, lat, intensity]
const URBAN_LIGHT_HUBS: Array<[number, number, number]> = [
  [-74, 40.7, 1.0], [-87.6, 41.8, 0.9], [-122.4, 37.7, 0.95], [-118.2, 34.0, 0.9],
  [-95.3, 29.7, 0.8], [-79.3, 43.6, 0.8], [-99.1, 19.4, 0.85], [-46.6, -23.5, 0.9],
  [-58.4, -34.6, 0.8], [-0.1, 51.5, 1.0], [2.3, 48.8, 0.95], [13.4, 52.5, 0.9],
  [4.9, 52.3, 0.85], [9.1, 45.4, 0.85], [-3.7, 40.4, 0.85], [37.6, 55.7, 0.9],
  [31.2, 30.0, 0.85], [3.3, 6.5, 0.75], [28.0, -26.2, 0.8], [55.2, 25.2, 0.9],
  [72.8, 19.0, 1.0], [77.2, 28.6, 1.0], [77.6, 12.9, 0.95], [80.2, 13.0, 0.85],
  [88.3, 22.5, 0.85], [103.8, 1.35, 1.0], [100.5, 13.7, 0.85], [106.8, -6.2, 0.9],
  [114.1, 22.3, 0.95], [121.4, 31.2, 1.0], [116.4, 39.9, 0.95], [126.9, 37.5, 0.95],
  [139.7, 35.6, 1.0], [135.5, 34.6, 0.9], [151.2, -33.8, 0.9], [144.9, -37.8, 0.85],
];

function lonToX(lon: number, width: number): number {
  return ((lon + 180) / 360) * width;
}

function latToY(lat: number, height: number): number {
  return ((90 - lat) / 180) * height;
}

export interface ProceduralEarthTextures {
  colorMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

export function createEarthCanvasTextures(
  mode: 'atmospheric' | 'tactical'
): ProceduralEarthTextures {
  const width = 2048;
  const height = 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext('2d')!;

  // 1. Ocean Base
  if (mode === 'atmospheric') {
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
    oceanGrad.addColorStop(0, '#091529');
    oceanGrad.addColorStop(0.5, '#040b18');
    oceanGrad.addColorStop(1, '#081326');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, width, height);

    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, width, height);
  } else {
    ctx.fillStyle = '#06070a';
    ctx.fillRect(0, 0, width, height);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, width, height);
  }

  // 2. Subtle Lat/Lon Graticule Lines
  ctx.strokeStyle = mode === 'atmospheric' ? 'rgba(56, 189, 248, 0.09)' : 'rgba(228, 228, 231, 0.14)';
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = lonToX(lon, width);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = latToY(lat, height);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 3. Draw Continent Paths
  const traceContinents = (targetCtx: CanvasRenderingContext2D) => {
    targetCtx.beginPath();
    for (const poly of CONTINENT_POLYGONS) {
      poly.forEach(([lon, lat], idx) => {
        const x = lonToX(lon, width);
        const y = latToY(lat, height);
        if (idx === 0) targetCtx.moveTo(x, y);
        else targetCtx.lineTo(x, y);
      });
      targetCtx.closePath();
    }
  };

  if (mode === 'atmospheric') {
    traceContinents(ctx);
    const landGrad = ctx.createLinearGradient(0, 0, 0, height);
    landGrad.addColorStop(0, '#2a3942');
    landGrad.addColorStop(0.25, '#1e3438');
    landGrad.addColorStop(0.55, '#2b372c');
    landGrad.addColorStop(0.85, '#25313a');
    landGrad.addColorStop(1, '#313d46');
    ctx.fillStyle = landGrad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Subtle glowing coastlines on emissive map
    traceContinents(eCtx);
    eCtx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    eCtx.lineWidth = 2;
    eCtx.stroke();
  } else {
    // Tactical dot-matrix landmass (Image 3 aesthetic)
    ctx.save();
    traceContinents(ctx);
    ctx.fillStyle = '#12141a';
    ctx.fill();
    ctx.clip();

    // Dot matrix pattern inside continents
    ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
    const step = 9;
    for (let y = 0; y < height; y += step) {
      const latFactor = Math.max(0.25, Math.sin((y / height) * Math.PI));
      const xStep = Math.max(step, Math.round(step / latFactor));
      for (let x = 0; x < width; x += xStep) {
        ctx.fillRect(x, y, 3, 3);
      }
    }
    ctx.restore();

    traceContinents(ctx);
    ctx.strokeStyle = 'rgba(228, 228, 231, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();

    traceContinents(eCtx);
    eCtx.strokeStyle = 'rgba(165, 180, 252, 0.28)';
    eCtx.lineWidth = 1.6;
    eCtx.stroke();
  }

  // 4. Urban City-Light Clusters (glowing gold/amber dots on emissiveMap)
  for (const [lon, lat, intensity] of URBAN_LIGHT_HUBS) {
    const cx = lonToX(lon, width);
    const cy = latToY(lat, height);

    const glowRadius = 18 * intensity;
    const rad = eCtx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius);
    rad.addColorStop(0, mode === 'atmospheric' ? 'rgba(253, 224, 71, 0.95)' : 'rgba(245, 158, 11, 0.85)');
    rad.addColorStop(0.4, mode === 'atmospheric' ? 'rgba(245, 158, 11, 0.45)' : 'rgba(245, 158, 11, 0.25)');
    rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    eCtx.fillStyle = rad;
    eCtx.beginPath();
    eCtx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
    eCtx.fill();

    // Micro city scatter around hub
    for (let i = 0; i < 8; i++) {
      const angle = (i * 2.39996) + lon;
      const dist = 3 + ((i * 7) % 14);
      const sx = cx + Math.cos(angle) * dist;
      const sy = cy + Math.sin(angle) * dist * 0.7;
      eCtx.fillStyle = 'rgba(254, 240, 138, 0.75)';
      eCtx.fillRect(sx, sy, 2.2, 2.2);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.fillRect(sx, sy, 2, 2);
    }
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 8;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;

  return { colorMap, emissiveMap };
}
