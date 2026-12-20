import config from '../app.json';

test('S1: SDK 57 opts into the required iOS 27 scene lifecycle', () => {
  const [, properties] = config.expo.plugins.find(plugin => plugin[0] === 'expo-build-properties') as [string, any];
  expect(properties.ios).toEqual({ enableSceneSupport: true });
});

test('Size (M7): Android release builds shrink code and resources and ship phone ABIs only', () => {
  const [, properties] = config.expo.plugins.find(plugin => plugin[0] === 'expo-build-properties') as [string, any];
  expect(properties.android).toMatchObject({
    enableMinifyInReleaseBuilds: true, enableShrinkResourcesInReleaseBuilds: true,
    buildArchs: ['arm64-v8a', 'armeabi-v7a'],
  });
  // Skia and Nitro look up Java classes from C++ by name; R8 must not rename them.
  expect(properties.android.extraProguardRules).toContain('com.shopify.reactnative.skia');
  expect(properties.android.extraProguardRules).toContain('com.margelo.nitro');
});
