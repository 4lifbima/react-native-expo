import React from 'react';

import { Badge, BadgeTone } from '@/components/ui/Badge';
import { IconName } from '@/constants/icons';
import { TaskStatus } from '@/features/tasks/types/task.types';

const STATUS_META: Record<
  TaskStatus,
  { label: string; tone: BadgeTone; icon?: IconName }
> = {
  active: {
    label: 'Aktif',
    tone: 'primary',
    icon: 'time',
  },
  submitted: {
    label: 'Terkirim',
    tone: 'success',
    icon: 'success',
  },
  late: {
    label: 'Terlambat',
    tone: 'error',
    icon: 'warning',
  },
  upcoming: {
    label: 'Menunggu',
    tone: 'warning',
    icon: 'time',
  },
  closed: {
    label: 'Ditutup',
    tone: 'neutral',
    icon: 'info',
  },
};

export interface TaskStatusBadgeProps {
  status: TaskStatus;
}

export function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  const meta = STATUS_META[status];
  return <Badge label={meta.label} tone={meta.tone} icon={meta.icon} />;
}

