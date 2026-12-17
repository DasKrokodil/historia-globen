// Egen geometri för experiment #3817. u/v följer three.js SphereGeometry.
export function point(u, v, t) {
  const lon = (u - .5) * 2 * Math.PI, lat = (v - .5) * Math.PI;
  return [
    (1 - t) * Math.cos(lat) * Math.sin(lon) + t * lon,
    (1 - t) * Math.sin(lat) + t * lat,
    (1 - t) * Math.cos(lat) * Math.cos(lon),
  ];
}

// Matchar FlatMaps skärmpixlar per bildpixel; även efter zoom/panorering.
export function flatCamera({ height, scale, cx, cy, fov }) {
  const unit = 2 * Math.PI / 4096;
  return [(cx - 2048) * unit, (1024 - cy) * unit,
    height * unit / scale / (2 * Math.tan(fov * Math.PI / 360))];
}

export const ease = t => t * t * (3 - 2 * t);
