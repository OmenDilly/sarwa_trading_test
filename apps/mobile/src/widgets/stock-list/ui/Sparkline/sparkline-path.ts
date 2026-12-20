import { Skia } from '@shopify/react-native-skia';

/** Drawing box of the sparkline in points. The stroke keeps a 1-point margin. */
export const SPARKLINE = { width: 58, height: 28 };

/** Polyline through the closes, scaled to fill the box. A flat series draws a centered line. */
export function sparklinePath(values: readonly number[]) {
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const path = Skia.PathBuilder.Make();
  const width = SPARKLINE.width - 2;
  const height = SPARKLINE.height - 6;
  values.forEach((value, i) => {
    const x = 1 + i * width / Math.max(1, values.length - 1);
    const y = range ? 3 + height - (value - min) * height / range : SPARKLINE.height / 2;
    if (i) path.lineTo(x, y);
    else path.moveTo(x, y);
  });
  return path.build();
}
