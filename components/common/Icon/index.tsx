import React from "react";
import type { LucideIcon } from "lucide-react-native";
// One import per icon. Importing from the package root would put every Lucide
// icon in the app bundle.
import ArrowLeftRight from "lucide-react-native/icons/arrow-left-right";
import Bell from "lucide-react-native/icons/bell";
import BellOff from "lucide-react-native/icons/bell-off";
import BookOpen from "lucide-react-native/icons/book-open";
import Calendar from "lucide-react-native/icons/calendar";
import CalendarCheck from "lucide-react-native/icons/calendar-check";
import Camera from "lucide-react-native/icons/camera";
import Check from "lucide-react-native/icons/check";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import ChevronUp from "lucide-react-native/icons/chevron-up";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import CircleCheck from "lucide-react-native/icons/circle-check";
import CircleQuestionMark from "lucide-react-native/icons/circle-question-mark";
import Clock from "lucide-react-native/icons/clock";
import CloudOff from "lucide-react-native/icons/cloud-off";
import Copy from "lucide-react-native/icons/copy";
import CreditCard from "lucide-react-native/icons/credit-card";
import Download from "lucide-react-native/icons/download";
import Eye from "lucide-react-native/icons/eye";
import EyeOff from "lucide-react-native/icons/eye-off";
import FileCheck from "lucide-react-native/icons/file-check";
import FilePlus from "lucide-react-native/icons/file-plus";
import FileText from "lucide-react-native/icons/file-text";
import GraduationCap from "lucide-react-native/icons/graduation-cap";
import HandCoins from "lucide-react-native/icons/hand-coins";
import House from "lucide-react-native/icons/house";
import Info from "lucide-react-native/icons/info";
import Key from "lucide-react-native/icons/key";
import Lightbulb from "lucide-react-native/icons/lightbulb";
import List from "lucide-react-native/icons/list";
import ListChecks from "lucide-react-native/icons/list-checks";
import Lock from "lucide-react-native/icons/lock";
import LogOut from "lucide-react-native/icons/log-out";
import Mail from "lucide-react-native/icons/mail";
import Megaphone from "lucide-react-native/icons/megaphone";
import MessageSquare from "lucide-react-native/icons/message-square";
import Moon from "lucide-react-native/icons/moon";
import Pencil from "lucide-react-native/icons/pencil";
import PiggyBank from "lucide-react-native/icons/piggy-bank";
import Plus from "lucide-react-native/icons/plus";
import RotateCcw from "lucide-react-native/icons/rotate-ccw";
import Search from "lucide-react-native/icons/search";
import SearchX from "lucide-react-native/icons/search-x";
import Share from "lucide-react-native/icons/share";
import Shield from "lucide-react-native/icons/shield";
import ShieldCheck from "lucide-react-native/icons/shield-check";
import Signature from "lucide-react-native/icons/signature";
import Store from "lucide-react-native/icons/store";
import Trash from "lucide-react-native/icons/trash-2";
import TriangleAlert from "lucide-react-native/icons/triangle-alert";
import User from "lucide-react-native/icons/user";
import Users from "lucide-react-native/icons/users";
import Wallet from "lucide-react-native/icons/wallet";
import X from "lucide-react-native/icons/x";
import { useTheme } from "@/contexts/ThemeContext";
import type { Palette } from "@/constants/theme";

const ICONS = {
  "arrow-left-right": ArrowLeftRight,
  bell: Bell,
  "bell-off": BellOff,
  "book-open": BookOpen,
  calendar: Calendar,
  "calendar-check": CalendarCheck,
  camera: Camera,
  check: Check,
  "chevron-down": ChevronDown,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  "chevron-up": ChevronUp,
  "circle-alert": CircleAlert,
  "circle-check": CircleCheck,
  "circle-help": CircleQuestionMark,
  clock: Clock,
  "cloud-off": CloudOff,
  copy: Copy,
  "credit-card": CreditCard,
  download: Download,
  eye: Eye,
  "eye-off": EyeOff,
  "file-check": FileCheck,
  "file-plus": FilePlus,
  "file-text": FileText,
  "graduation-cap": GraduationCap,
  "hand-coins": HandCoins,
  house: House,
  info: Info,
  key: Key,
  lightbulb: Lightbulb,
  list: List,
  "list-checks": ListChecks,
  lock: Lock,
  "log-out": LogOut,
  mail: Mail,
  megaphone: Megaphone,
  "message-square": MessageSquare,
  moon: Moon,
  pencil: Pencil,
  "piggy-bank": PiggyBank,
  plus: Plus,
  "rotate-ccw": RotateCcw,
  search: Search,
  "search-x": SearchX,
  share: Share,
  shield: Shield,
  "shield-check": ShieldCheck,
  signature: Signature,
  store: Store,
  trash: Trash,
  "triangle-alert": TriangleAlert,
  user: User,
  users: Users,
  wallet: Wallet,
  x: X,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  /** 20 in rows and tabs, 18 in buttons, 22 in quick actions. */
  size?: number;
  color?: keyof Palette;
  strokeWidth?: number;
}

/** An outline icon. Decorative: put the label on the button or row around it. */
export const Icon: React.FC<IconProps> = ({ name, size = 20, color = "ink", strokeWidth = 2 }) => {
  const { colors } = useTheme();
  const Glyph = ICONS[name];
  return <Glyph size={size} color={colors[color]} strokeWidth={strokeWidth} />;
};
