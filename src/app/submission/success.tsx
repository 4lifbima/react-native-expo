import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FileItem } from '@/components/form/FileItem';
import { Screen } from '@/components/layout/Screen';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Divider';
import { StateView } from '@/components/ui/StateView';
import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, LAYOUT, RADIUS, SPACING } from '@/constants/spacing';
import { SummaryRow } from '@/features/submissions/components/SummaryRow';
import { useSubmissionDraft } from '@/features/submissions/context/SubmissionDraftContext';
import { SubmissionStatus } from '@/features/submissions/types/submission.types';
import { formatDateTimeId } from '@/lib/date-utils';

function getReceiptBadgeProps(status: SubmissionStatus) {
  switch (status) {
    case 'late':
      return { label: 'Terlambat', tone: 'error' as const, icon: 'warning' as const };
    case 'pending':
      return { label: 'Menunggu', tone: 'warning' as const, icon: 'time' as const };
    default:
      return { label: 'Terkirim', tone: 'success' as const, icon: 'success' as const };
  }
}

export default function SubmissionSuccessScreen() {
  const router = useRouter();
  const { lastReceipt } = useSubmissionDraft();
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  if (!lastReceipt) {
    return (
      <Screen>
        <StateView
          icon="info"
          tone="neutral"
          title="Bukti pengumpulan tidak ditemukan"
          description="Belum ada pengumpulan terbaru pada sesi ini. Kembali ke beranda untuk melihat daftar tugas aktif."
          actionLabel="Kembali ke Beranda"
          onAction={() => router.dismissTo('/')}
        />
      </Screen>
    );
  }

  const badgeProps = getReceiptBadgeProps(lastReceipt.status);

  const handleCopyId = async () => {
    try {
      await Clipboard.setStringAsync(lastReceipt.submissionId);
      setCopied(true);
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2400);
    } catch {
      // Clipboard unavailable on current environment; fail silently without crashing.
    }
  };

  return (
    <Screen
      footer={
        <Button
          label="Kembali ke Beranda"
          variant="primary"
          leftIcon="home"
          onPress={() => router.dismissTo('/')}
        />
      }
    >
      <View style={styles.content}>
        <View style={styles.hero}>
          <View style={styles.successIconWrap}>
            <AppIcon name="success" size={32} color={COLORS.success} strokeWidth={1.85} />
          </View>

          <AppText variant="h1" style={styles.heroTitle}>
            Tugas berhasil dikirim
          </AppText>

          <AppText variant="body" color="textSecondary" style={styles.heroSubtitle}>
            Simpan ID pengumpulan di bawah ini sebagai bukti resmi bahwa tugas Anda telah diterima.
          </AppText>
        </View>

        <View style={styles.receiptCard}>
          <View style={styles.idRow}>
            <View style={styles.idTextWrap}>
              <AppText variant="caption" color="textTertiary">
                ID Pengumpulan
              </AppText>
              <AppText variant="h3" selectable>
                {lastReceipt.submissionId}
              </AppText>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                copied
                  ? 'ID pengumpulan sudah disalin'
                  : `Salin ID pengumpulan ${lastReceipt.submissionId}`
              }
              onPress={handleCopyId}
              style={({ pressed }) => [
                styles.copyButton,
                copied && styles.copyButtonSuccess,
                pressed && styles.copyButtonPressed,
              ]}
            >
              <AppIcon
                name={copied ? 'check' : 'copy'}
                size={16}
                color={copied ? COLORS.success : COLORS.text}
              />
              <AppText variant="caption" color={copied ? 'success' : 'text'}>
                {copied ? 'Tersalin' : 'Salin'}
              </AppText>
            </Pressable>
          </View>

          <Divider />

          <View style={styles.statusRow}>
            <View style={styles.statusMeta}>
              <AppText variant="caption" color="textTertiary">
                Status
              </AppText>
              <Badge
                label={badgeProps.label}
                tone={badgeProps.tone}
                icon={badgeProps.icon}
              />
            </View>

            <View style={styles.timeMeta}>
              <AppText variant="caption" color="textTertiary">
                Waktu Pengiriman
              </AppText>
              <AppText variant="label" color="text">
                {formatDateTimeId(lastReceipt.submittedAt)}
              </AppText>
            </View>
          </View>

          <Divider />

          <View style={styles.summaryList}>
            <SummaryRow label="Nama Tugas" value={lastReceipt.taskTitle} />
            <SummaryRow label="Judul Pengumpulan" value={lastReceipt.title} />
            <SummaryRow label="Nama Peserta" value={lastReceipt.participantName} />
            <SummaryRow label="Nomor Peserta" value={lastReceipt.participantIdentifier} />
            {lastReceipt.classOrGroup ? (
              <SummaryRow label="Kelas / Kelompok" value={lastReceipt.classOrGroup} />
            ) : null}
          </View>
        </View>

        <View style={styles.attachmentsSection}>
          <AppText variant="h3">
            Berkas Terkirim ({lastReceipt.attachments.length})
          </AppText>
          <View style={styles.attachmentList}>
            {lastReceipt.attachments.map((file) => (
              <FileItem
                key={file.id}
                originalName={file.originalName}
                mimeType={file.mimeType}
                sizeBytes={file.sizeBytes}
                statusMessage="Terkirim"
              />
            ))}
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: SPACING.xl,
    paddingTop: SPACING.md,
  },
  hero: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  successIconWrap: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  heroTitle: {
    textAlign: 'center',
  },
  heroSubtitle: {
    textAlign: 'center',
    maxWidth: 360,
  },
  receiptCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  idTextWrap: {
    flex: 1,
    gap: 2,
  },
  copyButton: {
    minHeight: LAYOUT.minTouchTarget,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.input,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  copyButtonSuccess: {
    backgroundColor: COLORS.successSoft,
    borderColor: COLORS.successSoft,
  },
  copyButtonPressed: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  statusMeta: {
    gap: SPACING.xs,
  },
  timeMeta: {
    gap: SPACING.xs,
  },
  summaryList: {
    gap: SPACING.md,
  },
  attachmentsSection: {
    gap: SPACING.sm,
  },
  attachmentList: {
    gap: SPACING.xs,
  },
});
