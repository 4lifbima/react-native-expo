import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Copy,
  File,
  FileText,
  House,
  Image,
  Info,
  Mail,
  Paperclip,
  RefreshCw,
  Send,
  Upload,
  UserRound,
  WifiOff,
  X,
  type LucideIcon,
} from 'lucide-react-native';

import { COLORS } from '@/constants/colors';

/**
 * Centralized, type-safe icon mapping using lucide-react-native exclusively.
 * Never build icon names dynamically from API payloads.
 * Source of truth: DESIGN.md Section 6 & RULE.md Section 4.
 */
export const ICONS = {
  home: House,
  back: ArrowLeft,
  task: ClipboardList,
  detail: FileText,
  upload: Upload,
  attachment: Paperclip,
  pdf: FileText,
  document: File,
  image: Image,
  remove: X,
  close: X,
  success: CheckCircle2,
  check: Check,
  error: AlertCircle,
  warning: AlertTriangle,
  deadline: CalendarClock,
  time: Clock,
  user: UserRound,
  email: Mail,
  info: Info,
  copy: Copy,
  send: Send,
  refresh: RefreshCw,
  chevronRight: ChevronRight,
  offline: WifiOff,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export const ICON_DEFAULTS = {
  size: 20,
  headerSize: 24,
  smallSize: 18,
  strokeWidth: 1.85,
  neutralColor: COLORS.textSecondary,
  primaryColor: COLORS.primary,
} as const;
