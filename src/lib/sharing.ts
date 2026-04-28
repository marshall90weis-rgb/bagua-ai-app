import { captureRef } from 'react-native-view-shot';
import * as ExpoSharing from 'expo-sharing';
import { Share } from 'react-native';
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

    const canShare = await ExpoSharing.isAvailableAsync();
    if (canShare) {
      await ExpoSharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share Your I Ching Oracle',
        UTI: 'public.png',
      });
    }
  } catch {
    // user cancelled or share failed
  }
}

// Generate a short invite link for Oracle Match.
// Format: oracle.app/m/[hexId-base36][timestamp-suffix]
// The real backend resolves this link and serves the companion reading flow.
export function generateInviteLink(hexagramId: number): string {
  const hex = hexagramId.toString(36).padStart(2, '0');
  const ts = Date.now().toString(36).slice(-5);
  return `https://oracle.app/m/${hex}${ts}`;
}

// Share an Oracle Match invite via the native share sheet.
// The invite link carries the hexagram ID; the backend stores the reading context.
export async function shareOracleMatchInvite(
  hexagramId: number,
  hexagramName: string
): Promise<void> {
  const link = generateInviteLink(hexagramId);
  const message =
    `I asked the I Ching and received ${hexagramName}.\n\n` +
    `Cast your own oracle — we'll get a combined reading that reveals how our paths relate.\n\n` +
    link;

  try {
    await Share.share({ message, url: link }, { dialogTitle: 'Send Oracle Match Invite' });
  } catch {
    // user cancelled
  }
}
