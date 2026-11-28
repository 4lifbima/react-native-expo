import type { LucideIcon } from 'lucide-react-native';
import AlertCircle from 'lucide-react-native/icons/alert-circle';
import AlertTriangle from 'lucide-react-native/icons/alert-triangle';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import CalendarClock from 'lucide-react-native/icons/calendar-clock';
import Check from 'lucide-react-native/icons/check';
import CheckCircle2 from 'lucide-react-native/icons/check-circle-2';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import Clock from 'lucide-react-native/icons/clock';
import Copy from 'lucide-react-native/icons/copy';
import File from 'lucide-react-native/icons/file';
import FileText from 'lucide-react-native/icons/file-text';
import House from 'lucide-react-native/icons/house';
import Image from 'lucide-react-native/icons/image';
import Info from 'lucide-react-native/icons/info';
import Mail from 'lucide-react-native/icons/mail';
import Paperclip from 'lucide-react-native/icons/paperclip';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import Send from 'lucide-react-native/icons/send';
import Upload from 'lucide-react-native/icons/upload';
import UserRound from 'lucide-react-native/icons/user-round';
import WifiOff from 'lucide-react-native/icons/wifi-off';
import X from 'lucide-react-native/icons/x';

import { COLORS } from '@/constants/colors';

/**
 * Centralized, type-safe icon mapping using lucide-react-native direct subpaths.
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
