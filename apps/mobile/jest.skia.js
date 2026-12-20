/* global jest */
// Skia draws pixels on a native surface. Tests assert behavior, text and
// accessibility, so draw calls render nothing and paths record their commands.
jest.mock('@shopify/react-native-skia', () => {
  const { createElement } = require('react');
  const { View } = require('react-native');
  const draw = () => null;
  // Paths are immutable, as after Skia removes the deprecated SkPath
  // mutators; a PathBuilder records commands and builds the final path.
  const builder = () => {
    const commands = [];
    const self = {
      moveTo: (...args) => { commands.push(['M', ...args]); return self; },
      lineTo: (...args) => { commands.push(['L', ...args]); return self; },
      addRect: (rect) => { commands.push(['R', rect]); return self; },
      close: () => { commands.push(['Z']); return self; },
      build: () => ({ commands: [...commands] }),
    };
    return self;
  };
  return {
    Canvas: ({ style, testID }) => createElement(View, { style, testID }),
    Circle: draw, DashPathEffect: draw, Group: draw, Line: draw, LinearGradient: draw, Path: draw, Rect: draw, Text: draw,
    matchFont: () => ({ getTextWidth: (text) => text.length * 6 }),
    Skia: { Path: { Make: () => ({ commands: [] }) }, PathBuilder: { Make: builder }, XYWHRect: (x, y, width, height) => ({ x, y, width, height }) },
    vec: (x, y) => ({ x, y }),
  };
});
