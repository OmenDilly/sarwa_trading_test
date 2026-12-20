import type { Stack } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Platform, Pressable, Text } from 'react-native';
import { colors } from '@/shared/ui';
import { SessionStatus } from '../SessionStatus/SessionStatus';
import { styles } from './DetailPage.styles';

type Options = ComponentProps<typeof Stack.Screen>['options'];

type Header = {
  id: string;
  title: string;
  symbol?: string;
  saved: boolean;
  /** Blocks the back swipe while a finger is on the chart. */
  touching: boolean;
  favorite: ReactNode;
  back: () => void;
  toggle: (id: string) => void;
};

/**
 * Native header options. iOS puts the favorite in a native toolbar button,
 * Android in the app bar. Callers memoize the result so the native header
 * does not reconfigure on unrelated renders.
 */
export function headerOptions({ id, title, symbol, saved, touching, favorite, back, toggle }: Header): Options {
  return {
    headerShown: true, title, gestureEnabled: !touching,
    // iOS 26 lets a rightward drag anywhere pop the screen. Disabling
    // gestureEnabled on touch arrives from JS after that native recognizer has
    // already begun, so a press on the chart could still go back. Keep only
    // the standard back swipe from the screen edge.
    fullScreenGestureEnabled: false,
    headerTitle: () => <SessionStatus id={id} source={title} />,
    headerTitleAlign: 'center', headerBackButtonDisplayMode: 'minimal',
    headerTintColor: colors.text, headerStyle: { backgroundColor: colors.canvas }, headerShadowVisible: false,
    headerTitleStyle: { fontSize: 16, color: colors.secondary },
    // Unknown ID: no stock to save, and a plain Back that also works on direct entry.
    headerLeft: symbol ? undefined : () => <Pressable onPress={back}><Text style={styles.backLabel}>Back</Text></Pressable>,
    headerRight: Platform.OS === 'android' ? () => favorite : undefined,
    unstable_headerRightItems: Platform.OS === 'ios' && symbol ? () => [{
      type: 'button', label: (saved ? 'Remove ' : 'Save ') + symbol,
      icon: { type: 'sfSymbol', name: saved ? 'star.fill' : 'star' },
      tintColor: saved ? colors.favorite : colors.text, onPress: () => toggle(id),
    }] : undefined,
  };
}
