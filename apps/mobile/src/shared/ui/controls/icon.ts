/** A system symbol: an SF Symbol on iOS and a Material Symbol on Android. */
export type IconProps = { name: { ios: string; android: string }; size: number; color: string };

/** A round icon-only button floating over content. */
export type GlassButtonProps = {
  icon: IconProps['name'];
  /** Spoken name. The button has no visible text. */
  label: string;
  onPress: () => void;
  /** Symbol color, for example yellow for a toggle that is on. */
  tint?: string;
  /** A toggle: announced as a switch with its on or off state. */
  checked?: boolean;
};
