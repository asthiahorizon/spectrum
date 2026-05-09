// iOS-only IAP wrapper. Metro resolves this file ONLY on iOS native builds.
// In Expo Go without dev client, the native module isn't linked → require may throw.
let IapModule: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  IapModule = require('react-native-iap');
} catch (_e) {
  IapModule = null;
}
export { IapModule };
