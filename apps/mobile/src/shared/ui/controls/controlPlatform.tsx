import type { Choice } from './choice';
import type { IconProps } from './icon';

type NativeControls = {
  Segments: <T extends string>(props: Choice<T>) => React.ReactElement;
  Surface?: React.ComponentType<React.PropsWithChildren>;
  Star?: React.ComponentType<{ selected: boolean }>;
  Icon?: React.ComponentType<IconProps>;
};

export const nativeUI = false;
export const native: NativeControls | undefined = undefined;
