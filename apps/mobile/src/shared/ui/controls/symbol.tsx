import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { IconProps } from './icon';

/** Native symbol view shared by the iOS and Android control sets. Decorative for screen readers. */
export function SymbolIcon({ name, size, color }: IconProps) {
  return <SymbolView accessible={false} name={name as SymbolViewProps['name']} size={size} tintColor={color}
    style={{ width: size, height: size }} />;
}
