import config from '../app.json';

test('S1: SDK 57 opts into the required iOS 27 scene lifecycle', () => {
  expect(config.expo.plugins).toContainEqual([
    'expo-build-properties', { ios: { enableSceneSupport: true } },
  ]);
});
