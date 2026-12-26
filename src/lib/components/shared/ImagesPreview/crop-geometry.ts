export type CropPoint = {
  x: number;
  y: number;
};

export type CropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type NaturalCropRect = {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
};

export function createCropRect(
  start: CropPoint,
  end: CropPoint,
  boundsWidth: number,
  boundsHeight: number,
): CropRect | undefined {
  if (
    !Number.isFinite(boundsWidth) ||
    !Number.isFinite(boundsHeight) ||
    boundsWidth <= 0 ||
    boundsHeight <= 0
  ) {
    return undefined;
  }

  const clamp = (value: number, max: number) =>
    Math.min(max, Math.max(0, value));
  const x1 = clamp(start.x, boundsWidth);
  const y1 = clamp(start.y, boundsHeight);
  const x2 = clamp(end.x, boundsWidth);
  const y2 = clamp(end.y, boundsHeight);
  const x = Math.min(x1, x2);
  const y = Math.min(y1, y2);
  const width = Math.abs(x2 - x1);
  const height = Math.abs(y2 - y1);

  return width > 0 && height > 0 ? { x, y, width, height } : undefined;
}

export function toNaturalCropRect(
  crop: CropRect,
  displayWidth: number,
  displayHeight: number,
  naturalWidth: number,
  naturalHeight: number,
): NaturalCropRect | undefined {
  if (
    !Number.isFinite(displayWidth) ||
    !Number.isFinite(displayHeight) ||
    !Number.isFinite(naturalWidth) ||
    !Number.isFinite(naturalHeight) ||
    displayWidth <= 0 ||
    displayHeight <= 0 ||
    naturalWidth <= 0 ||
    naturalHeight <= 0
  ) {
    return undefined;
  }

  const left = Math.min(displayWidth, Math.max(0, crop.x));
  const top = Math.min(displayHeight, Math.max(0, crop.y));
  const right = Math.min(displayWidth, Math.max(left, crop.x + crop.width));
  const bottom = Math.min(displayHeight, Math.max(top, crop.y + crop.height));
  const sx = Math.round((left / displayWidth) * naturalWidth);
  const sy = Math.round((top / displayHeight) * naturalHeight);
  const ex = Math.round((right / displayWidth) * naturalWidth);
  const ey = Math.round((bottom / displayHeight) * naturalHeight);

  if (ex <= sx || ey <= sy) return undefined;

  return { sx, sy, sw: ex - sx, sh: ey - sy };
}
