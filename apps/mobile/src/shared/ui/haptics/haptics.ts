import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const { AndroidHaptics: A } = Haptics;

/**
 * Android plays the system haptics engine through the view, like native
 * controls, and needs no vibration permission. Newer constants exist from
 * API 30 or 34; an older device rejects them and gets the closest older one.
 */
function android(type: Haptics.AndroidHaptics, fallback: Haptics.AndroidHaptics) {
  Haptics.performAndroidHapticsAsync(type)?.catch(() => Haptics.performAndroidHapticsAsync(fallback)?.catch(() => {}));
}

/** Feedback is a courtesy: a device without haptics stays silent. */
function ios(play: () => Promise<void> | undefined) {
  play()?.catch(() => {});
}

/**
 * The few haptic meanings the app uses, mapped to each platform's own
 * vocabulary: UIKit feedback generators on iOS, HapticFeedbackConstants on Android.
 */
export const haptics = {
  /** A segmented control or filter moved to another value. */
  select: () => Platform.OS === 'android' ? android(A.Segment_Tick, A.Clock_Tick)
    : ios(Haptics.selectionAsync),
  /** A stock was starred or unstarred. */
  toggle: (on: boolean) => Platform.OS === 'android' ? android(on ? A.Toggle_On : A.Toggle_Off, A.Virtual_Key)
    : ios(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** A long press started inspecting the chart. */
  inspect: () => Platform.OS === 'android' ? android(A.Long_Press, A.Long_Press)
    : ios(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  /** The chart cursor moved to another bar. */
  scrub: () => Platform.OS === 'android' ? android(A.Segment_Frequent_Tick, A.Clock_Tick)
    : ios(Haptics.selectionAsync),
  /** A control opened something, such as search. */
  open: () => Platform.OS === 'android' ? android(A.Virtual_Key, A.Virtual_Key)
    : ios(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** The user cancelled, such as closing search: softer than a confirming tap. */
  cancel: () => Platform.OS === 'android' ? android(A.Virtual_Key_Release, A.Virtual_Key)
    : ios(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
  /** An action the user expected did not happen. */
  fail: () => Platform.OS === 'android' ? android(A.Reject, A.Long_Press)
    : ios(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
