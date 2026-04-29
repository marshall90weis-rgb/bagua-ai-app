import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';
import * as MediaLibrary from 'expo-media-library';
import { Linking, Alert, Platform } from 'react-native';
import type { View } from 'react-native';

/** Capture the off-screen ShareCard and return a local file URI. */
export async function captureImage(
  viewRef: React.RefObject<View | null>
): Promise<string | null> {
  if (!viewRef.current) return null;
  try {
    return await captureRef(viewRef, { format: 'png', quality: 1, result: 'tmpfile' });
  } catch {
    return null;
  }
}

/** Capture + open system Share Sheet. Returns the captured URI for reuse. */
export async function captureAndShare(
  viewRef: React.RefObject<View | null>
): Promise<string | null> {
  const uri = await captureImage(viewRef);
  if (!uri) return null;

  try {
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share Your I Ching Oracle',
        UTI: 'public.png',
      });
    }
  } catch {
    // User cancelled or share unavailable
  }

  return uri;
}

/** Copy a rich-text reading summary to the system clipboard. */
export async function copyReadingText(
  question: string,
  hexagramSymbol: string,
  hexagramName: string,
  interpretation: string
): Promise<void> {
  const excerpt = interpretation.length > 500
    ? interpretation.slice(0, 500) + '…'
    : interpretation;

  const text = [
    `${hexagramSymbol}  ${hexagramName}`,
    '',
    `"${question}"`,
    '',
    excerpt,
    '',
    '— I Ching Oracle',
  ].join('\n');

  await Clipboard.setStringAsync(text);
}

/** Save image to camera roll, then deep-link into Instagram Story editor. */
export async function shareToInstagramStory(
  imageUri: string
): Promise<{ success: boolean; error?: string }> {
  // iOS only — Instagram deep links don't work on Android in the same way
  if (Platform.OS !== 'ios') {
    return { success: false, error: 'Instagram Story sharing is only supported on iOS.' };
  }

  const igUrl = 'instagram://';
  const canOpenIG = await Linking.canOpenURL(igUrl).catch(() => false);
  if (!canOpenIG) {
    return { success: false, error: 'Instagram is not installed on this device.' };
  }

  const { status } = await MediaLibrary.requestPermissionsAsync();
  if (status !== 'granted') {
    return {
      success: false,
      error: 'Camera roll permission is required to share to Instagram.',
    };
  }

  try {
    const asset = await MediaLibrary.createAssetAsync(imageUri);
    await Linking.openURL(`instagram://library?LocalIdentifier=${asset.id}`);
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not open Instagram.',
    };
  }
}
