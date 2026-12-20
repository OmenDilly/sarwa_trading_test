import { Host, SegmentedButton, SingleChoiceSegmentedButtonRow, Text } from '@expo/ui/jetpack-compose';
import type { Choice } from './choice';
import { SymbolIcon } from './symbol';
import { colors } from '../theme/palette';

function Segments<T extends string>({ values, value, select, disabled, width }: Choice<T>) {
  return <Host colorScheme="dark" style={{ height: 48, width: width ?? (values.length === 3 ? 172 : 150) }}>
    <SingleChoiceSegmentedButtonRow>
      {values.map(item => <SegmentedButton key={item} selected={value === item} enabled={disabled !== item}
        colors={{ activeContainerColor: colors.accent, activeContentColor: colors.text,
          inactiveContentColor: colors.text, inactiveContainerColor: colors.control }}
        onClick={() => select(item)}>
        <SegmentedButton.Label><Text>{item}</Text></SegmentedButton.Label>
      </SegmentedButton>)}
    </SingleChoiceSegmentedButtonRow>
  </Host>;
}

export const nativeUI = true;
export const native = { Segments, Star: undefined, Surface: undefined, Icon: SymbolIcon };
