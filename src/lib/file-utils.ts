import * as DocumentPicker from 'expo-document-picker';
import { File as ExpoFile } from 'expo-file-system';
import { Platform } from 'react-native';

import { SelectedAttachment } from '@/features/submissions/types/submission.types';
import { CandidateFileInput } from '@/lib/file-validation';

export * from '@/lib/file-validation';

export interface FileAvailabilityCheckResult {
  available: boolean;
  missingFileNames: string[];
}

export interface PickDocumentsResult {
  canceled: boolean;
  files: CandidateFileInput[];
  errorMessage?: string;
}

/**
 * Verifies that all selected files are still accessible on the device before uploading.
 */
export async function verifyAttachmentsAvailable(
  attachments: SelectedAttachment[]
): Promise<FileAvailabilityCheckResult> {
  const missingFileNames: string[] = [];

  for (const attachment of attachments) {
    if (Platform.OS === 'web') {
      if (!attachment.uri && !attachment.webFile) {
        missingFileNames.push(attachment.originalName);
      }
      continue;
    }

    try {
      const localFile = new ExpoFile(attachment.uri);
      if (!localFile.exists || localFile.size <= 0) {
        missingFileNames.push(attachment.originalName);
      }
    } catch {
      missingFileNames.push(attachment.originalName);
    }
  }

  return {
    available: missingFileNames.length === 0,
    missingFileNames,
  };
}

/**
 * Launches the system document picker without requesting broad storage permissions.
 */
export async function pickTaskDocuments(options: {
  allowedMimeTypes: string[];
  multiple: boolean;
}): Promise<PickDocumentsResult> {
  try {
    const pickerType =
      options.allowedMimeTypes.length > 0 ? options.allowedMimeTypes : ['*/*'];

    const result = await DocumentPicker.getDocumentAsync({
      type: pickerType,
      copyToCacheDirectory: true,
      multiple: options.multiple,
      base64: false,
    });

    if (result.canceled) {
      return { canceled: true, files: [] };
    }

    const files: CandidateFileInput[] = result.assets.map((asset) => {
      let resolvedSize = asset.size;

      if (
        Platform.OS !== 'web' &&
        (typeof resolvedSize !== 'number' || resolvedSize <= 0) &&
        asset.uri
      ) {
        try {
          const fileHandle = new ExpoFile(asset.uri);
          if (fileHandle.exists && fileHandle.size > 0) {
            resolvedSize = fileHandle.size;
          }
        } catch {
          // Leave undefined so validation reports unreadable size cleanly.
        }
      }

      if (Platform.OS === 'web' && asset.file && typeof resolvedSize !== 'number') {
        resolvedSize = asset.file.size;
      }

      return {
        uri: asset.uri,
        originalName: asset.name,
        mimeType: asset.mimeType ?? asset.file?.type,
        sizeBytes: resolvedSize,
        webFile: asset.file,
      };
    });

    return { canceled: false, files };
  } catch {
    return {
      canceled: false,
      files: [],
      errorMessage:
        'Tidak dapat membuka pemilih berkas. Pastikan izin akses dokumen pada perangkat aktif lalu coba lagi.',
    };
  }
}
