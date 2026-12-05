// The rows on the Profile tab.

import type { Href } from "expo-router";
import type { IconName } from "@/components/common/Icon";
import type { Tone } from "@/components/common/IconTile";

export interface SettingsItem {
  title: string;
  subtitle: string;
  icon: IconName;
  tone: Tone;
  route: Href;
}

export const profileSettings: { title: string; items: SettingsItem[] }[] = [
  {
    title: "Account",
    items: [
      {
        title: "Edit account details",
        subtitle: "Name, phone, address and bank",
        icon: "user",
        tone: "primary",
        route: "/settings/edit-profile",
      },
      {
        title: "Security",
        subtitle: "Your password",
        icon: "shield",
        tone: "kola",
        route: "/settings/security",
      },
      {
        title: "Notifications",
        subtitle: "What we tell you about",
        icon: "bell",
        tone: "ochre",
        route: "/settings/notification-preferences",
      },
      {
        title: "Theme",
        subtitle: "Light, dark or system",
        icon: "moon",
        tone: "terracotta",
        route: "/settings/theme-preference",
      },
    ],
  },
  {
    title: "More",
    items: [
      {
        title: "Help & FAQ",
        subtitle: "Answers and contact",
        icon: "circle-help",
        tone: "primary",
        route: "/support",
      },
      {
        title: "Cooperative guidelines",
        subtitle: "Rules and payment terms",
        icon: "list-checks",
        tone: "ochre",
        route: "/settings/guidelines",
      },
      {
        title: "Prospectus",
        subtitle: "About us, funds, loans and governance",
        icon: "book-open",
        tone: "kola",
        route: "/settings/prospectus",
      },
      {
        title: "Privacy policy",
        subtitle: "How your data is used",
        icon: "file-text",
        tone: "terracotta",
        route: "/settings/privacy-policy",
      },
    ],
  },
];
