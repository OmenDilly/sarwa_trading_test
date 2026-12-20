import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue,
  withTiming, type SharedValue } from 'react-native-reanimated';
import { Drawing } from './drawing';
import { bucketBars, layout, lineTone } from './geometry';
import { useMemo, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Bar, Period, Series } from '@/entities/history';
import { colors, haptics } from '@/shared/ui';


/**
 * Haptic ticks while inspecting. A slow finger feels every bar, like a
 * picker wheel; a fast one gets a tick at most every FAST_STEP points, or
 * a 1D sweep over about a bar per point would buzz continuously.
 */
const FAST_STEP = 4;
/** Finger speed, in points per millisecond, above which ticks thin out. */
const FAST = 0.15;
type Props = { direction?: number; pending?: boolean; mode: 'Line' | 'Candles'; period: Period; series: Series; inspect?: (active: boolean) => void; touch?: (active: boolean) => void };
const zone = { timeZone: 'America/New_York' };
const clock = new Intl.DateTimeFormat('en-US', { ...zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const date = new Intl.DateTimeFormat('en-US', { ...zone, month: 'short', day: 'numeric' });
const fullDate = new Intl.DateTimeFormat('en-US', { ...zone, month: 'short', day: 'numeric', year: 'numeric' });
const money = (n: number) => n.toFixed(2);
/** One-minute slots in a regular session, 9:30 to 16:00 ET. */
const SESSION = 390;
/** Height of the strip above the plot: the date line, or the readout while inspecting. */
const STRIP = 40;
/** Gap between the strip and the plot, where the guide line starts. */
const PLOT_TOP = 14;
/** Column kept right of the plot for the price labels. */
const PRICE_COLUMN = 48;
/** Minutes per candle on 1D. */
const CANDLE = 5;
/** When a bar happened: one line for the line readout. */
function when(b: Bar, candles: boolean, period: Period) {
  return (period === '1Y' ? fullDate.format(b.start) :
    date.format(b.start) + ' · ' + clock.format(b.start) + (candles ? '–' + clock.format(b.end) : ''))
    + (b.partial ? ' *' : '');
}

/** Spoken and line readout: the time, then the price or the four candle prices. */
function describe(b: Bar, candles: boolean, period: Period) {
  return [when(b, candles, period), ...(candles
    ? ['O ' + money(b.open), 'H ' + money(b.high), 'L ' + money(b.low), 'C ' + money(b.close)]
    : ['$' + money(b.close)])];
}

/** The candle readout's left column: the day above, the time span (or year) below. */
function candleWhen(b: Bar, period: Period) {
  const day = date.format(b.start) + (b.partial ? ' *' : '');
  return period === '1Y' ? [day, String(new Date(b.start).getUTCFullYear())]
    : [day, clock.format(b.start) + '–' + clock.format(b.end)];
}

/** Index of the point closest to `position`. Points are sorted by x, so bisect instead of scanning every bar. */
function nearestIndex(points: readonly { x: number }[], position: number) {
  let low = 0;
  let high = points.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (points[middle].x < position) low = middle + 1;
    else high = middle;
  }
  return low > 0 && position - points[low - 1].x < points[low].x - position ? low - 1 : low;
}

export function Plot(props: Props) {
  const [size, resize] = useState<{ width: number; height: number }>();
  return <View style={{ flex: 1, minHeight: 220 }} onLayout={({ nativeEvent }) => resize(nativeEvent.layout)}>
    <Inspection {...props} size={size} />
  </View>;
}

function Inspection(props: Props & { size?: { width: number; height: number } }) {
  const { series, mode, period, inspect: lock, touch, size } = props;
  const candles = mode === 'Candles';
  const day = period === '1D';
  // 1D candles are five minutes wide; the readout and accessibility step through the same candles.
  const bars = useMemo(() => day && candles ? bucketBars(series.bars, CANDLE) : series.bars,
    [series.bars, day, candles]);
  const last = bars[bars.length - 1];
  const width = Math.max(80, (size?.width ?? 300) - PRICE_COLUMN);
  // Reserve the readout strip, the plot margin and the time labels.
  const height = Math.max(90, (size?.height ?? 220) - 65 - (STRIP - 16));
  // 1D places bars on the session clock, so time visibly advances to the right.
  const axis = day ? (candles ? SESSION / CANDLE : SESSION) : undefined;
  const frame = useMemo(() => layout(bars, width, height, candles, axis), [bars, width, height, candles, axis]);
  const { points, step } = frame;
  const [index, select] = useState<number>();
  const selectionKey = period + mode + String(props.pending);
  const [previousKey, setPreviousKey] = useState(selectionKey);
  if (previousKey !== selectionKey) {
    setPreviousKey(selectionKey);
    select(undefined);
  }
  const drag = useRef<{ offset: number; position: number; active: boolean; tick?: number; bar?: number;
    at: number; speed: number }>({ offset: 0, position: 0, active: false, at: 0, speed: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const gesture = drag.current;
    return () => {
      clearTimeout(timer.current);
      if (gesture.active) lock?.(false);
      touch?.(false);
      gesture.active = false;
    };
  }, [lock, touch, selectionKey]);
  function clear() {
    clearTimeout(timer.current);
    touch?.(false);
    if (drag.current.active) lock?.(false);
    drag.current.active = false;
    drag.current.tick = undefined;
    drag.current.bar = undefined;
    select(undefined);
  }

  function inspect() {
    const nearest = nearestIndex(points, drag.current.position);
    const at = points[nearest].x;
    const gesture = drag.current;
    if (gesture.tick === undefined || gesture.bar === undefined) {
      gesture.tick = at;
      gesture.bar = nearest;
    } else if (nearest !== gesture.bar
      && (gesture.speed < FAST || Math.abs(at - gesture.tick) >= FAST_STEP)) {
      gesture.tick = at;
      gesture.bar = nearest;
      haptics.scrub();
    }
    // While the finger is down the guide snaps to the bar from the touch event
    // itself, before React renders the readout. A glide here lags the finger.
    if (alpha.get() > 0.5) {
      x.set(points[nearest].x);
      y.set(points[nearest].close);
    }
    select(nearest);
  }
  const current = index === undefined ? undefined : bars[index];
  const point = index === undefined ? undefined : points[index];
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const alpha = useSharedValue(0);
  const cursor = useMemo(() => ({ x, y, alpha }), [x, y, alpha]);
  useEffect(() => {
    if (!point) {
      alpha.set(withTiming(0, { duration: reduced ? 0 : 140 }));
      return;
    }
    if (alpha.get() < 0.5 || reduced) {
      x.set(point.x);
      y.set(point.close);
    } else if (!drag.current.active) {
      // Accessibility steps glide between bars. A drag already placed the guide in inspect().
      const glide = { duration: 150, easing: Easing.out(Easing.cubic) };
      x.set(withTiming(point.x, glide));
      y.set(withTiming(point.close, glide));
    }
    alpha.set(withTiming(1, { duration: reduced ? 0 : 90 }));
  }, [point, reduced, x, y, alpha]);
  const label = current ? describe(current, candles, period) : [];
  const band = Math.max(4, Math.min(step, 20));
  const tick = (b: Bar) => day ? clock.format(b.start) : date.format(b.start);
  // On 1D the labels mark the session, not the observed bars: open, midday and close.
  const opening = series.bars[0].start - series.bars[0].slot * 60000;
  const labels = day ? [0, SESSION / 2, SESSION].map(minutes => clock.format(opening + minutes * 60000))
    : [tick(bars[0]), bars.length > 4 ? tick(bars[Math.floor(bars.length / 2)]) : undefined,
      bars.length > 1 ? tick(last) : undefined];
  return (
    <View style={{ flex: 1, minHeight: 220 }}>
      {/* Fixed-height strip above the plot. It shows the date; while inspecting,
          the readout floats here instead, centred on the guide line and sitting
          on its top end. The plot below never moves. */}
      <View style={styles.strip}>
        {current ? null : (
          <View style={styles.idle}>
            {/* The session state lives in the header, so the strip names only gaps in the data. */}
            {series.partial && <Text style={styles.meta}>Partial history</Text>}
          </View>
        )}
      </View>
      {current && <Readout x={x} alpha={alpha} span={width + PRICE_COLUMN}>
        {candles ? <CandleTable bar={current} period={period} /> : <>
          <Text style={styles.value}>{label[0]}</Text>
          <Text style={[styles.value, styles.strong]}>{label[1]}</Text>
        </>}
      </Readout>}
      <View style={{ flex: 1 }}
        accessible accessibilityRole="adjustable" accessibilityLabel={mode + ' chart'}
        accessibilityState={{ busy: !!props.pending }}
        accessibilityHint="Swipe up or down to inspect prices. Activate to clear."
        accessibilityValue={{ text: label.join(', ') || describe(last, candles, period).join(', ') }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }, { name: 'activate' }]}
        onAccessibilityAction={({ nativeEvent: { actionName } }) => {
          if (actionName === 'activate') clear();
          else if (actionName === 'increment') select(Math.min(bars.length - 1, (index ?? -1) + 1));
          else select(Math.max(0, (index ?? bars.length) - 1));
        }}
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => !drag.current.active}
        onResponderGrant={({ nativeEvent: e }) => {
          clear();
          // Block the system back swipe as soon as a finger rests on the plot.
          touch?.(true);
          drag.current.offset = e.locationX - e.pageX;
          drag.current.position = e.locationX;
          drag.current.at = Date.now();
          drag.current.speed = 0;
          timer.current = setTimeout(() => {
            drag.current.active = true;
            lock?.(true);
            haptics.inspect();
            inspect();
          }, 250);
        }}
        onResponderMove={({ nativeEvent: e }) => {
          const gesture = drag.current;
          const position = e.pageX + gesture.offset;
          // Finger speed falls at once when the finger slows, so slow inspection ticks
          // immediately, and rises smoothed, so one jittery event does not thin ticks.
          const now = Date.now();
          const elapsed = now - gesture.at;
          const instant = elapsed > 0 ? Math.abs(position - gesture.position) / elapsed : Infinity;
          gesture.speed = Math.min(instant, gesture.speed * 0.5 + instant * 0.5);
          gesture.at = now;
          gesture.position = position;
          if (drag.current.active) inspect();
        }}
        onResponderRelease={clear} onResponderTerminate={clear}>
        <View pointerEvents="none" style={{ marginTop: PLOT_TOP, width, height }}>
          {size && <Drawing target={frame} width={width} height={height} candles={candles}
            color={lineTone(props.direction ?? 0)} cursor={cursor} band={band} />}
          <Animated.View key={period} entering={FadeIn.duration(240)} exiting={FadeOut.duration(110)}
            style={[styles.absolute, { top: height + 9, width, flexDirection: 'row', justifyContent: 'space-between' }]}>
            {labels.map((label, i) => label ? <Text key={i} style={styles.meta}>{label}</Text> : null)}
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

/**
 * The inspection readout. Its centre follows the guide line on the UI thread
 * and its bottom rests on the line's top end. Near either edge it slides
 * inward so it stays whole inside the chart.
 */
function Readout({ x, alpha, span, children }: { x: SharedValue<number>; alpha: SharedValue<number>; span: number;
  children: ReactNode }) {
  const size = useSharedValue(0);
  const follow = useAnimatedStyle(() => {
    const w = size.value;
    return {
      // Hidden for the one frame before its width is known, so it never flashes off-centre.
      opacity: w > 0 ? alpha.value : 0,
      transform: [{ translateX: Math.min(Math.max(x.value - w / 2, 0), Math.max(0, span - w)) }],
    };
  });
  return (
    <View pointerEvents="none" style={styles.readoutLane}>
      <Animated.View onLayout={e => size.set(e.nativeEvent.layout.width)} style={[styles.readout, follow]}>
        {children}
      </Animated.View>
    </View>
  );
}

/** Candle prices as a two-row table: day and time on the left, O and H over L and C. */
function CandleTable({ bar, period }: { bar: Bar; period: Period }) {
  const [top, bottom] = candleWhen(bar, period);
  const cell = (name: string, value: number) =>
    <Text style={[styles.value, styles.strong, styles.cell]}><Text style={styles.key}>{name} </Text>{money(value)}</Text>;
  return (
    <View style={styles.table}>
      <View>
        <Text style={styles.value}>{top}</Text>
        <Text style={styles.value}>{bottom}</Text>
      </View>
      <View>
        {cell('O', bar.open)}
        {cell('L', bar.low)}
      </View>
      <View>
        {cell('H', bar.high)}
        {cell('C', bar.close)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  absolute: { position: 'absolute', top: 0, left: 0 },
  meta: { color: colors.secondary, fontSize: 12 },
  strip: { height: STRIP, justifyContent: 'center' },
  idle: { flexDirection: 'row', justifyContent: 'space-between' },
  // The lane covers the strip and the gap above the plot; the readout sits on its bottom edge.
  readoutLane: { position: 'absolute', top: 0, left: 0, right: 0, height: STRIP + PLOT_TOP,
    justifyContent: 'flex-end', alignItems: 'flex-start' },
  readout: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 9, paddingVertical: 4,
    borderRadius: 8, backgroundColor: colors.control },
  table: { flexDirection: 'row', gap: 10 },
  cell: { textAlign: 'right' },
  key: { color: colors.secondary, fontWeight: '400' },
  value: { color: colors.secondary, fontSize: 12, fontVariant: ['tabular-nums'], lineHeight: 15 },
  strong: { color: colors.text, fontWeight: '600' },
});
