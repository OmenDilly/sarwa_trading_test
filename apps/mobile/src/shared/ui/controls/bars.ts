import { Platform } from 'react-native';
import { nativeUI } from './controlPlatform';

/**
 * Whether screens use the system navigation bars: the bottom toolbar with an
 * integrated search field exists from iOS 26. Older iOS, Android and tests
 * draw the app's own header and floating dock instead.
 */
export function hasNativeBars(os: string, version: string | number, native: boolean) {
  return native && os === 'ios' && parseInt(String(version), 10) >= 26;
}

export const nativeBars = hasNativeBars(Platform.OS, Platform.Version, nativeUI);
