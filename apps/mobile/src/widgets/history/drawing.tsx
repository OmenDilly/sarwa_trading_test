import { memo, useEffect, useLayoutEffect, useRef } from 'react';
import { scheduleOnUI } from 'react-native-worklets';
import { Platform, View } from 'react-native';
import { Canvas, Circle, DashPathEffect, Group, Line, LinearGradient, matchFont, Path, Rect, Skia, Text,
  vec } from '@shopify/react-native-skia';
import { Easing, useDerivedValue, useReducedMotion, useSharedValue, withDelay,
  withSequence, withTiming, type DerivedValue, type SharedValue } from 'react-native-reanimated';
import { colors } from '@/shared/ui';
import { type Frame, interpolateFrame, lineTone } from './geometry';

/** Cursor geometry lives on the UI thread so the guide and readout glide between samples. */
export type Cursor = { x: SharedValue<number>; y: SharedValue<number>; alpha: SharedValue<number> };

const morph = Easing.inOut(Easing.cubic);
const grid = [0, 1, 2, 3, 4];
/** Axis prices sit in a column right of the plot, inside the same canvas. */
const AXIS = 48;
/** Room above and below the plot so the top and bottom prices are not clipped. */
const BLEED = 9;
// Helvetica and Roboto digits are tabular, so morphing prices do not jitter.
const tickFont = matchFont({ fontFamily: Platform.select({ ios: 'Helvetica', default: 'sans-serif' }), fontSize: 11 });
/**
 * Owner trial, 19 December 2026: the chart without the gradient fill under the
 * line. Set to true to restore it; nothing else depends on this flag.
 */
const SHOW_AREA = false;

/**
 * Axis prices are Skia text driven by the frame on the UI thread. Animated
 * TextInputs committed to the React tree on every morph frame and froze the
 * main thread for 2.4 s on an iPhone 16e (final pass, 20 December 2026).
 */
function PriceTick({ frame, fraction, height, right }:
  { frame: DerivedValue<Frame>; fraction: number; height: number; right: number }) {
  const text = useDerivedValue(() => {
    const { top, span } = frame.value;
    return (top - span * fraction).toFixed(2);
  });
  const x = useDerivedValue(() => right - tickFont.getTextWidth(text.value));
  // Baseline of 11 pt digits centred on the grid line.
  return <Text x={x} y={fraction * height + 4} text={text} font={tickFont} color={colors.secondary} />;
}

type Rgb = [number, number, number];

function rgb(hex: string): Rgb {
  'worklet';
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  'worklet';
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function tint(c: Rgb, alpha: number) {
  'worklet';
  return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + alpha + ')';
}

// Build only the paths that are visible. Both sets exist only during the
// Line/Candles cross-fade.
function trace(frame: Frame, height: number, mode: number) {
  'worklet';
  const lines = mode < 1;
  const bodies = mode > 0;
  const { points, step } = frame;
  const half = Math.min(7, Math.max(0.45, step * 0.32));
  const line = Skia.PathBuilder.Make();
  const area = Skia.PathBuilder.Make();
  const gaps = Skia.PathBuilder.Make();
  const rising = Skia.PathBuilder.Make();
  const falling = Skia.PathBuilder.Make();
  for (let i = 0; i < points.length; i++) {
    const { x, open, close, high, low, gap } = points[i];
    // Screen y grows downward, so a lower close coordinate is a higher price.
    if (bodies) {
      const body = close <= open ? rising : falling;
      body.addRect(Skia.XYWHRect(x - 0.6, high, 1.2, Math.max(1, low - high)));
      body.addRect(Skia.XYWHRect(x - half, Math.min(close, open), half * 2, Math.max(1, Math.abs(close - open))));
    }
    if (!lines) continue;
    if (gap && i) {
      gaps.moveTo(points[i - 1].x, points[i - 1].close);
      gaps.lineTo(x, close);
    }
    if (!i || gap) line.moveTo(x, close);
    else line.lineTo(x, close);
    if (!i) area.moveTo(x, close);
    else area.lineTo(x, close);
  }
  const last = points[points.length - 1];
  if (lines) {
    area.lineTo(last.x, height);
    area.lineTo(points[0].x, height);
    area.close();
  }
  return { line: line.build(), area: area.build(), gaps: gaps.build(),
    rising: rising.build(), falling: falling.build(), last };
}

type Props = { target: Frame; width: number; height: number; candles: boolean; color: string; cursor: Cursor; band: number };

export const Drawing = memo(function Drawing({ target, width, height, candles, color, cursor, band }: Props) {
  const reduced = useReducedMotion();
  const start = useSharedValue(target);
  const end = useSharedValue(target);
  const progress = useSharedValue(1);
  const reveal = useSharedValue(reduced ? 1 : 0);
  const glow = useSharedValue(reduced ? 1 : 0);
  const mode = useSharedValue(candles ? 1 : 0);
  const frame = useDerivedValue(() => interpolateFrame(start.value, end.value, progress.value));
  // Gain and Loss cross-fade when the sign of the shown change flips.
  const fromTone = useSharedValue(rgb(color));
  const toTone = useSharedValue(rgb(color));
  const toneProgress = useSharedValue(1);
  const shownColor = useRef(color);
  useLayoutEffect(() => {
    if (shownColor.current === color) return;
    shownColor.current = color;
    const next = rgb(color);
    const duration = reduced ? 0 : 360;
    scheduleOnUI(() => {
      'worklet';
      fromTone.value = mix(fromTone.value, toTone.value, toneProgress.value);
      toTone.value = next;
      toneProgress.value = 0;
      toneProgress.value = withTiming(1, { duration, easing: morph });
    });
  }, [color, fromTone, toTone, toneProgress, reduced]);
  const tone = useDerivedValue(() => mix(fromTone.value, toTone.value, toneProgress.value));
  const stroke = useDerivedValue(() => tint(tone.value, 1));

  const previous = useRef(target);
  const measured = useRef({ width, height });
  useLayoutEffect(() => {
    if (previous.current === target) return;
    // A live trade changes at most the tail. Range and mode changes reshape the chart.
    const live = Math.abs(previous.current.points.length - target.points.length) <= 2;
    previous.current = target;
    // A new plot size is layout, not data: the screen is still settling (for
    // example during the push transition). Morphing from the old size would
    // look like the chart stretching, so jump to the new geometry.
    const resized = measured.current.width !== width || measured.current.height !== height;
    measured.current = { width, height };
    const duration = reduced || resized ? 0 : live ? 220 : 420;
    // Capture the frame on screen on the UI thread. Reading it here would block JS.
    scheduleOnUI(() => {
      'worklet';
      end.value = target;
      if (duration === 0) {
        start.value = target;
        progress.value = 1;
        return;
      }
      start.value = frame.value;
      progress.value = 0;
      progress.value = withTiming(1, { duration, easing: morph });
    });
  }, [target, start, end, progress, frame, reduced, width, height]);
  useEffect(() => {
    if (reduced) return;
    reveal.set(withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }));
    // The area lights up once the line has finished: a brief flare, then settle.
    glow.set(withDelay(380, withSequence(
      withTiming(1.35, { duration: 320, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: 520, easing: Easing.inOut(Easing.quad) }),
    )));
  }, [reveal, glow, reduced]);
  useEffect(() => {
    mode.set(withTiming(candles ? 1 : 0, { duration: reduced ? 0 : 260, easing: morph }));
  }, [candles, mode, reduced]);

  const shape = useDerivedValue(() => trace(frame.value, height, mode.value));
  const line = useDerivedValue(() => shape.value.line);
  const area = useDerivedValue(() => shape.value.area);
  const gaps = useDerivedValue(() => shape.value.gaps);
  const rising = useDerivedValue(() => shape.value.rising);
  const falling = useDerivedValue(() => shape.value.falling);
  const endX = useDerivedValue(() => shape.value.last.x);
  const endY = useDerivedValue(() => shape.value.last.close);
  const lineOpacity = useDerivedValue(() => 1 - mode.value);
  const areaOpacity = useDerivedValue(() => Math.min(1, glow.value) * (1 - mode.value));
  const shades = useDerivedValue(() => [tint(tone.value, Math.min(0.5, 0.32 * glow.value)), tint(tone.value, 0)]);
  const clip = useDerivedValue(() => Skia.XYWHRect(-8, -8, (width + 16) * reveal.value, height + 16));

  const guideTop = useDerivedValue(() => vec(cursor.x.value, 0));
  const guideBottom = useDerivedValue(() => vec(cursor.x.value, height));
  const bandX = useDerivedValue(() => cursor.x.value - band / 2);
  const bandOpacity = useDerivedValue(() => cursor.alpha.value * mode.value);
  const shadeWidth = useDerivedValue(() => Math.max(0, width - cursor.x.value));
  // Line inspection dims the future at 38%. Candles are never dimmed.
  const shadeOpacity = useDerivedValue(() => cursor.alpha.value * 0.38 * (1 - mode.value));
  const ringOpacity = useDerivedValue(() => cursor.alpha.value * (1 - mode.value));

  return <View style={{ position: 'absolute', width: width + AXIS, height }}>
    <Canvas style={{ position: 'absolute', top: -BLEED, width: width + AXIS, height: height + BLEED * 2 }}>
      <Group transform={[{ translateY: BLEED }]}>
      {grid.map(i => <Line key={i} p1={vec(0, height * i / 4)} p2={vec(width, height * i / 4)}
        color={colors.divider} strokeWidth={1} />)}
      <Rect x={bandX} y={0} width={band} height={height} color="#FFFFFF18" opacity={bandOpacity} />
      {SHOW_AREA && <Path path={area} opacity={areaOpacity}>
        <LinearGradient start={vec(0, 0)} end={vec(0, height)} colors={shades} />
      </Path>}
      <Group clip={clip}>
        <Group opacity={lineOpacity}>
          <Path path={gaps} style="stroke" strokeWidth={1.5} color={stroke}>
            <DashPathEffect intervals={[3, 4]} />
          </Path>
          <Path path={line} style="stroke" strokeWidth={2.5} strokeJoin="round" strokeCap="round" color={stroke} />
          <Circle cx={endX} cy={endY} r={7} color={stroke} opacity={0.2} />
          <Circle cx={endX} cy={endY} r={4} color={stroke} />
        </Group>
        <Group opacity={mode}>
          <Path path={rising} color={lineTone(1)} />
          <Path path={falling} color={lineTone(-1)} />
        </Group>
      </Group>
      <Rect x={cursor.x} y={0} width={shadeWidth} height={height} color={colors.canvas} opacity={shadeOpacity} />
      <Line p1={guideTop} p2={guideBottom} color={colors.secondary} strokeWidth={1} opacity={cursor.alpha} />
      <Group opacity={ringOpacity}>
        <Circle cx={cursor.x} cy={cursor.y} r={6} color={colors.canvas} />
        <Circle cx={cursor.x} cy={cursor.y} r={5} style="stroke" strokeWidth={2} color={colors.text} />
      </Group>
      {grid.map(i => <PriceTick key={i} fraction={i / 4} frame={frame} height={height} right={width + AXIS} />)}
      </Group>
    </Canvas>
  </View>;
});
