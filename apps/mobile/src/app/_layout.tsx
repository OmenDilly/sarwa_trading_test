import { Stack, ThemeProvider, DarkTheme } from 'expo-router';
import { Appearance } from 'react-native';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import * as SystemUI from 'expo-system-ui';
import { Bootstrap } from '@/bootstrap';
import { colors } from '@/shared/ui';

// The default dark theme paints navigation containers near-black. Use the app
// canvas so edge swipes and transitions never expose a different background.
const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: colors.canvas, card: colors.canvas } };

// freezeOnBlur: Markets stays mounted under Stock Detail to keep its scroll
// position. Freezing it stops its rows and sparklines from re-rendering on
// every trade while hidden, which keeps the JS thread free for the chart.
export default function RootLayout() {
  useEffect(() => {
    Appearance.setColorScheme('dark');
    SystemUI.setBackgroundColorAsync(colors.canvas).catch(() => {});
    return () => Appearance.setColorScheme('unspecified');
  }, []);
  return (
    // KeyboardProvider tracks the keyboard frame by frame for KeyboardStickyView (Markets search).
    <KeyboardProvider>
      <ThemeProvider value={theme}>
        <Bootstrap>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas }, freezeOnBlur: true }} />
        </Bootstrap>
      </ThemeProvider>
    </KeyboardProvider>
  );
}
