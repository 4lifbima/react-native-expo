import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import {
  DEFAULT_SUBMISSION_VALUES,
  hasNonEmptySubmissionInput,
} from '@/features/submissions/schemas/submissionSchema';
import {
  SelectedAttachment,
  SubmissionDraft,
  SubmissionFormValues,
  SubmissionReceipt,
} from '@/features/submissions/types/submission.types';
import { generateIdempotencyKey } from '@/lib/idempotency';

const DRAFT_STORAGE_PREFIX = '@portal_tugas/draft_text_v1:';

interface PersistedTextDraft {
  participantName: string;
  participantIdentifier: string;
  email: string;
  classOrGroup: string;
  title: string;
  notes: string;
  updatedAt: string;
}

interface SubmissionDraftContextValue {
  getDraft: (taskId: string) => SubmissionDraft | undefined;
  hasDraftForTask: (taskId: string) => boolean;
  loadPersistedDraft: (taskId: string) => Promise<SubmissionFormValues | null>;
  saveDraft: (params: {
    taskId: string;
    values: SubmissionFormValues;
    attachments: SelectedAttachment[];
    persistText?: boolean;
  }) => SubmissionDraft;
  clearDraft: (taskId: string) => Promise<void>;
  lastReceipt: SubmissionReceipt | null;
  setLastReceipt: (receipt: SubmissionReceipt | null) => void;
  submittedReceiptsByTask: Record<string, SubmissionReceipt>;
  recordSubmissionSuccess: (receipt: SubmissionReceipt) => Promise<void>;
}

const SubmissionDraftContext = createContext<SubmissionDraftContextValue | null>(null);

function computeDraftFingerprint(
  values: SubmissionFormValues,
  attachments: SelectedAttachment[]
): string {
  const fileSig = attachments
    .map((file) => `${file.id}:${file.originalName}:${file.sizeBytes}`)
    .join('|');
  return JSON.stringify([
    values.participantName,
    values.participantIdentifier,
    values.email,
    values.classOrGroup,
    values.title,
    values.notes,
    fileSig,
  ]);
}

function getStorageKey(taskId: string): string {
  return `${DRAFT_STORAGE_PREFIX}${taskId}`;
}

export function SubmissionDraftProvider({ children }: { children: React.ReactNode }) {
  const [draftsByTask, setDraftsByTask] = useState<Record<string, SubmissionDraft>>({});
  const [persistedTaskIds, setPersistedTaskIds] = useState<Record<string, boolean>>({});
  const [lastReceipt, setLastReceipt] = useState<SubmissionReceipt | null>(null);
  const [submittedReceiptsByTask, setSubmittedReceiptsByTask] = useState<
    Record<string, SubmissionReceipt>
  >({});

  useEffect(() => {
    let active = true;
    AsyncStorage.getAllKeys()
      .then((keys) => {
        if (!active) {
          return;
        }
        const map: Record<string, boolean> = {};
        for (const key of keys) {
          if (key.startsWith(DRAFT_STORAGE_PREFIX)) {
            const taskId = key.slice(DRAFT_STORAGE_PREFIX.length);
            if (taskId) {
              map[taskId] = true;
            }
          }
        }
        setPersistedTaskIds(map);
      })
      .catch(() => {
        // Non-critical: local draft badge simply stays hidden if storage is unavailable.
      });

    return () => {
      active = false;
    };
  }, []);

  const getDraft = useCallback(
    (taskId: string) => draftsByTask[taskId],
    [draftsByTask]
  );

  const hasDraftForTask = useCallback(
    (taskId: string) => {
      const inMemory = draftsByTask[taskId];
      if (inMemory && hasNonEmptySubmissionInput(inMemory.values, inMemory.attachments)) {
        return true;
      }
      return Boolean(persistedTaskIds[taskId]);
    },
    [draftsByTask, persistedTaskIds]
  );

  const loadPersistedDraft = useCallback(
    async (taskId: string): Promise<SubmissionFormValues | null> => {
      try {
        const raw = await AsyncStorage.getItem(getStorageKey(taskId));
        if (!raw) {
          return null;
        }
        const parsed = JSON.parse(raw) as Partial<PersistedTextDraft>;
        return {
          ...DEFAULT_SUBMISSION_VALUES,
          participantName: typeof parsed.participantName === 'string' ? parsed.participantName : '',
          participantIdentifier:
            typeof parsed.participantIdentifier === 'string' ? parsed.participantIdentifier : '',
          email: typeof parsed.email === 'string' ? parsed.email : '',
          classOrGroup: typeof parsed.classOrGroup === 'string' ? parsed.classOrGroup : '',
          title: typeof parsed.title === 'string' ? parsed.title : '',
          notes: typeof parsed.notes === 'string' ? parsed.notes : '',
          declarationAccepted: false,
        };
      } catch {
        return null;
      }
    },
    []
  );

  const saveDraft = useCallback(
    (params: {
      taskId: string;
      values: SubmissionFormValues;
      attachments: SelectedAttachment[];
      persistText?: boolean;
    }): SubmissionDraft => {
      const { taskId, values, attachments, persistText = true } = params;
      let resolvedDraft: SubmissionDraft | null = null;

      setDraftsByTask((prev) => {
        const existing = prev[taskId];
        const previousFingerprint = existing
          ? computeDraftFingerprint(existing.values, existing.attachments)
          : null;
        const nextFingerprint = computeDraftFingerprint(values, attachments);

        const idempotencyKey =
          existing && previousFingerprint === nextFingerprint
            ? existing.idempotencyKey
            : generateIdempotencyKey(taskId);

        resolvedDraft = {
          taskId,
          values,
          attachments,
          idempotencyKey,
          updatedAt: new Date().toISOString(),
        };

        return {
          ...prev,
          [taskId]: resolvedDraft,
        };
      });

      // Persist text-only metadata draft (never binary files) when user entered text.
      if (persistText) {
        const hasText =
          values.participantName.trim().length > 0 ||
          values.participantIdentifier.trim().length > 0 ||
          values.email.trim().length > 0 ||
          values.classOrGroup.trim().length > 0 ||
          values.title.trim().length > 0 ||
          values.notes.length > 0;

        if (hasText) {
          const textDraft: PersistedTextDraft = {
            participantName: values.participantName,
            participantIdentifier: values.participantIdentifier,
            email: values.email,
            classOrGroup: values.classOrGroup,
            title: values.title,
            notes: values.notes,
            updatedAt: new Date().toISOString(),
          };
          AsyncStorage.setItem(getStorageKey(taskId), JSON.stringify(textDraft))
            .then(() => {
              setPersistedTaskIds((prev) => ({ ...prev, [taskId]: true }));
            })
            .catch(() => {
              // Ignore storage quota errors cleanly; in-memory draft remains intact.
            });
        } else {
          AsyncStorage.removeItem(getStorageKey(taskId))
            .then(() => {
              setPersistedTaskIds((prev) => {
                const next = { ...prev };
                delete next[taskId];
                return next;
              });
            })
            .catch(() => {});
        }
      }

      return (
        resolvedDraft ?? {
          taskId,
          values,
          attachments,
          idempotencyKey: generateIdempotencyKey(taskId),
          updatedAt: new Date().toISOString(),
        }
      );
    },
    []
  );

  const clearDraft = useCallback(async (taskId: string) => {
    setDraftsByTask((prev) => {
      if (!(taskId in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[taskId];
      return next;
    });

    setPersistedTaskIds((prev) => {
      if (!(taskId in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[taskId];
      return next;
    });

    try {
      await AsyncStorage.removeItem(getStorageKey(taskId));
    } catch {
      // Ignore cleanup errors cleanly.
    }
  }, []);

  const recordSubmissionSuccess = useCallback(
    async (receipt: SubmissionReceipt) => {
      setLastReceipt(receipt);
      setSubmittedReceiptsByTask((prev) => ({
        ...prev,
        [receipt.taskId]: receipt,
      }));
      await clearDraft(receipt.taskId);
    },
    [clearDraft]
  );

  return (
    <SubmissionDraftContext.Provider
      value={{
        getDraft,
        hasDraftForTask,
        loadPersistedDraft,
        saveDraft,
        clearDraft,
        lastReceipt,
        setLastReceipt,
        submittedReceiptsByTask,
        recordSubmissionSuccess,
      }}
    >
      {children}
    </SubmissionDraftContext.Provider>
  );
}

export function useSubmissionDraft(): SubmissionDraftContextValue {
  const ctx = useContext(SubmissionDraftContext);
  if (!ctx) {
    throw new Error('useSubmissionDraft harus digunakan di dalam SubmissionDraftProvider.');
  }
  return ctx;
}
