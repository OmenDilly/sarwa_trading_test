/* global jest */
// Skia draws pixels on a native surface. Tests assert behavior, text and
// accessibility, so draw calls render nothing and paths record their commands.
jest.mock('@shopify/react-native-skia', () => {
  const { createElement } = require('react');
  const { View } = require('react-native');
  const draw = () => null;
  const path = () => {
    const commands = [];
    const self = {
      commands,
      moveTo: (...args) => { commands.push(['M', ...args]); return self; },
      lineTo: (...args) => { commands.push(['L', ...args]); return self; },
      addRect: (rect) => { commands.push(['R', rect]); return self; },
      close: () => { commands.push(['Z']); return self; },
    };
    return self;
  };
  return {
    Canvas: ({ style, testID }) => createElement(View, { style, testID }),
    Circle: draw, DashPathEffect: draw, Group: draw, Line: draw, LinearGradient: draw, Path: draw, Rect: draw,
    Skia: { Path: { Make: path }, XYWHRect: (x, y, width, height) => ({ x, y, width, height }) },
    vec: (x, y) => ({ x, y }),
  };
});
