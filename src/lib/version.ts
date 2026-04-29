import { Platform } from 'react-native';

export function getAppVersion(): string {
  return `1.0.0 (${Platform.OS})`;
}
