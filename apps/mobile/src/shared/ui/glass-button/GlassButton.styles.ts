import { StyleSheet } from 'react-native';

export const BUTTON_SIZE = 48;
/**
 * Space a screen leaves above the home indicator for the iOS 26 bottom
 * toolbar. The floating toolbar does not add to the safe area reported to
 * React Native, so scrolling content must clear it explicitly.
 */
export const TOOLBAR_CLEARANCE = 64;

export const styles = StyleSheet.create({
  // Glass has a 24 pt corner radius, so a 48 pt square is a circle.
  button: { width: BUTTON_SIZE, height: BUTTON_SIZE, alignItems: 'center', justifyContent: 'center' },
});
