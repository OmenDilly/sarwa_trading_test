import { Glass, Icon } from '../controls/controls';
import type { GlassButtonProps } from '../controls/icon';
import { PressScale } from '../press-scale/PressScale';
import { colors } from '../theme/palette';
import { styles } from './GlassButton.styles';

/**
 * Round floating icon button for Android and tests. iOS puts these actions in
 * the native toolbar instead, so the system draws and morphs the glass.
 */
export function GlassButton({ icon, label, onPress, tint = colors.text, checked }: GlassButtonProps) {
  return (
    <Glass>
      <PressScale accessibilityRole={checked === undefined ? 'button' : 'switch'} accessibilityLabel={label}
        accessibilityState={checked === undefined ? undefined : { checked }} onPress={onPress} pressedScale={0.9}
        hitSlop={4} style={styles.button}>
        <Icon name={icon} size={21} color={tint} />
      </PressScale>
    </Glass>
  );
}
