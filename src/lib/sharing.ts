import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import type { View } from 'react-native';

export async function captureAndShare(
  viewRef: React.RefObject<View | null>
): Promise<void> {
  if (!viewRef.current) return;

  try {
    const uri = await captureRef(viewRef, {
      format: 'png',
      quality: 1,
      result: 'tmpfile',
    });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share Your I Ching Oracle',
        UTI: 'public.png',
      });
    }
  } catch {
    // 用户取消或分享失败 — 不处理
  }
}
