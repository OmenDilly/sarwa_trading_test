import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, useWindowDimensions } from 'react-native';
import type { IconProps } from './icon';
import { fixedGlyph } from './scale';

/**
 * Native symbol view shared by the iOS and Android control sets. Decorative for screen readers.
 * Android draws the symbol as a font glyph that follows the font scale, so its size is divided back.
 */
export function SymbolIcon({ name, size, color }: IconProps) {
  const { fontScale } = useWindowDimensions();
  const glyph = Platform.OS === 'android' ? fixedGlyph(size, fontScale) : size;
  return <SymbolView accessible={false} name={name as SymbolViewProps['name']} size={glyph} tintColor={color}
    style={{ width: size, height: size }} />;
}
