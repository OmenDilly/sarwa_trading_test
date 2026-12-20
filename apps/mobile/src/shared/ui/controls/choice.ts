/** Props of a single-choice segmented control. */
export type Choice<T extends string> = {
  values: T[];
  value: T;
  select: (value: T) => void;
  /** A value shown but not selectable, such as Live on a Demo-only server. */
  disabled?: T;
  /** Fixed control width. Platform defaults apply when omitted. */
  width?: number;
  /** Fixed control height, for example inside a toolbar. Platform defaults apply when omitted. */
  height?: number;
};
