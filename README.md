# DOMICOOP - Dominion Co-operative Society

<p align="center">
  <img src="./assets/images/logos/domicoop-logo.png" alt="DOMICOOP Logo" width="120" />
</p>

<p align="center">
  <strong>Born to Dominate</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#project-structure">Project Structure</a> •
  <a href="#design-system">Design System</a>
</p>

---

## 📱 Overview

DOMICOOP is the official **digital passbook** for members of **Dominion Co-operative Society**. It replaces the paper passbook with a secure, always-available record of each member's savings, contributions, and loans — letting members see their standing, apply for loans, and track transactions from their phone.

### Key Features

- **💰 Savings Management**: Track contributions, view transaction history, and monitor savings growth
- **💳 Loan Services**: Apply for loans, view loan details, and make payments
- **🌙 Dark Mode Support**: Full dark mode implementation with system preference detection
- **🔒 Secure Authentication**: Multi-factor authentication with biometric support
- **📊 Financial Dashboard**: Visual overview of savings, loans, and recent activities
- **🔔 Smart Notifications**: Real-time alerts for transactions, payments, and community updates
- **📱 Cross-Platform**: Built with React Native and Expo for iOS and Android

---

## 🎨 Design System

The app uses **Adire Cobalt**: a flat look drawn from Nigerian adire cloth, kente stripes and waist beads. It has no gradients and no shadows.

- **Colours, text styles, spacing and corners**: `constants/theme/`. Never write a hex value in a screen.
- **Fonts**: Plus Jakarta Sans for money, titles and names. Inter for everything else. Both are built into the app.
- **Themes**: light, dark, or the same as the phone.

### Colours with a fixed meaning

| Colour | Used for | Light | Dark |
|--------|----------|-------|------|
| `sand` | The page | #F6F1E9 | #17120E |
| `surface` | Cards | #FFFDF9 | #221C17 |
| `ink` | Main text | #1A1410 | #F3ECE3 |
| `primary` (cobalt) | Contributions and the main action | #0B50DA | #2558C8 |
| `terracotta` | Loans, and actions that delete something | #C4501A | #C4501A |
| `kola` | Success, verified, savings | #2F7D4F | #2F7D4F |
| `ochre` | Pending, reminders, the current step | #D99A1E | #E2A93A |

For coloured text use the `Text` version of a colour (`primaryText`, `terracottaText`, `kolaText`, `ochreText`). It stays readable in dark.

---

## 🛠 Tech Stack

### Core
- **Framework**: [Expo](https://expo.dev) ~58.1.0
- **React**: 19.3.0
- **React Native**: 0.88.1
- **Router**: [Expo Router](https://docs.expo.dev/router/introduction/) ~58.0.33

### UI & Styling
- **Animations**: [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/) 4.7.1
- **Gestures**: [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/) ~3.3.0
- **Icons**: [lucide-react-native](https://lucide.dev), through `components/common/Icon`
- **Drawing**: [react-native-svg](https://github.com/software-mansion/react-native-svg) 15.16.0 (patterns, beads, rings)

### State Management & Storage
- **Persistent State**: AsyncStorage with custom hooks
- **Theme State**: React Context API with AsyncStorage persistence

### Utilities
- **TypeScript**: ~5.9.2
- **Linting**: ESLint with Expo config
- **Safe Areas**: [React Native Safe Area Context](https://github.com/th3rdwave/react-native-safe-area-context) ~5.6.0

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/nexahub-tech/domicoop-mobile.git
   cd domicoop-mobile
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set the API address**
   ```bash
   cp .env.example .env.development.local
   ```
   Then put the Paystack test key in that file.

4. **Start the development server**
   ```bash
   npx expo start
   ```

5. **Run on your device**
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go app on physical device

### Which API each build uses

Only real production builds use the production API. Everything else uses the dev API.

| Build | API address | Where it is set |
|---|---|---|
| `npx expo start` on your computer | `https://api-dev.domicoop.org/v1` | `.env.development.local` |
| EAS `development` profile | `https://api-dev.domicoop.org/v1` | EAS `development` environment |
| EAS `preview` profile | `https://api-dev.domicoop.org/v1` | EAS `preview` environment |
| EAS `production` and `apk` profiles | `https://api.domicoop.org/v1` | EAS `production` environment |
| Maestro tests | `http://10.0.2.2:3200/v1` (a server on your computer) | the `e2e:metro` script |
| Release build made on your computer without EAS | none, so it can't reach any API | – |

Two checks enforce this:

- **When EAS builds the app:** `scripts/check-api-host.js` stops the build if the address is wrong for its `APP_ENV`.
- **When the app runs in development:** `lib/http.ts` throws an error if the address is the production API.

### EAS build profiles

Every build has the same ID, `com.nexahub.domicoop`, on Android and iOS. The profile decides the rest:

| Profile | Use it for | App name | API | File (Android) |
|---|---|---|---|---|
| `development` | Debugging, with Metro | DOMICOOP (DEV) | dev | APK, installed directly |
| `preview` | Pre-release testing through Google Play internal testing and TestFlight | DOMICOOP (DEV) | dev | AAB, uploaded to Google Play |
| `production` | Store releases | DOMICOOP | production | AAB, uploaded to Google Play |
| `apk` | Trying the production app without a store | DOMICOOP | production | APK, installed directly |

```bash
npm run build:dev
npm run build:preview
eas build -p android --profile production
```

- `build:dev` and `build:preview` only work on the `dev` branch, with no unsaved changes and the same commit as GitHub. Plain `eas build` skips that check and builds whatever branch is open.
- `build:dev` builds for Android. Add `-- -p ios` for iOS.
- `build:preview` starts the EAS workflow `.eas/workflows/preview.yml`. It builds the Android app and uploads it to Google Play internal testing, where testers can get it straight away.
- **Never promote a `preview` build to production in Google Play or submit it for App Store review.** It uses the dev API. `preview` and `production` builds are both uploaded to Google Play internal testing, so check the build number on EAS first.
- Don't upload `preview` with `eas submit --latest`. It can pick a build from another profile.
- A phone can hold only one of these builds at a time. Uninstall one before you install another: their signatures can differ, and the old build's sign-in and data would carry over.
- For a local production build, set `APP_ENV=production` on every command, including `npx expo prebuild` and Gradle.

### Build for Production

```bash
# Create native builds
npx expo prebuild

# Build for iOS
npx expo run:ios

# Build for Android  
npx expo run:android
```

---

## 📁 Project Structure

```
domicoop-mobile/
├── app/                  # Screens (Expo Router)
│   ├── (auth)/           # Splash, welcome, sign in, sign up, reset password
│   ├── (tabs)/           # Home, savings, loans, announcements, profile
│   ├── contributions/    # One contribution's receipt
│   ├── loans/            # One loan
│   ├── notifications/    # Notifications, and one announcement
│   ├── settings/         # Profile, security, theme, prospectus, guidelines
│   ├── success/          # Shown after a payment
│   ├── support/          # Help and questions
│   └── transactions/     # Add a contribution, apply for a loan, repay
├── components/
│   ├── common/           # Text, Button, Card, Screen, TopBar and other shared parts
│   └── ...               # One folder per area: auth, loans, savings, ...
├── constants/
│   ├── theme/            # Adire Cobalt: colours, text styles, spacing, corners
│   └── ...               # Loan, contribution, prospectus and guideline text
├── contexts/             # ThemeContext
├── hooks/                # Data hooks
├── lib/                  # API client, session, payments, helpers
├── utils/                # Receipt PDF
└── assets/               # Fonts and images
```

---

## 🎭 Available Screens

### Authentication
- **Splash Screen** - App launch with logo animation
- **Welcome Screen** - Entry point with social login options
- **Sign In** - Email/password login with "Remember me"
- **Sign Up** - Account creation with password strength indicator
- **Forgot Password** - Password reset flow
- **Reset Password** - New password creation

### Onboarding
- **Step 1** - Grow Your Savings
- **Step 2** - Instant Access to Loans  
- **Step 3** - Join a Thriving Community

### Main App (Tab Navigation)
- **Dashboard** - Overview of savings, loans, and recent transactions
- **Loans** - Active loans list with apply button
- **Savings** - Contribution history and portfolio
- **Profile** - Account settings and preferences

### Transaction Flows
- **Make Payment** - Pay outstanding loans
- **Add Contribution** - Add to savings
- **Apply for Loan** - Loan application form
- **Receipt** - One contribution, with a PDF to share

### Settings
- **Edit Profile** - Update personal information
- **Change Password** - Password management
- **Notification Preferences** - Alert settings
- **Security Settings** - 2FA and biometric auth
- **Theme Preference** - Light/Dark/System theme selection

---

## 🔧 Development Guidelines

### Code Style
- Use TypeScript for type safety
- Follow ESLint configuration (`npm run lint`)
- Use functional components with hooks
- Implement proper error handling

### Component Structure
```typescript
// Example component structure
import React from 'react';
import { Card } from '@/components/common/Card';
import { Text } from '@/components/common/Text';

interface Props {
  title: string;
}

export const MyComponent: React.FC<Props> = ({ title }) => (
  <Card>
    <Text variant="titleSm">{title}</Text>
  </Card>
);
```

Use the shared `Text` instead of React Native's. It sets the font, size and colour. Never set `fontWeight`: the fonts have one file per weight.

### Theme Usage
Always use theme colors from the `useTheme()` hook:
```typescript
const { colors, isDarkMode } = useTheme();
```

### Safe Areas
Use `SafeAreaView` and `useSafeAreaInsets` for proper spacing:
```typescript
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const insets = useSafeAreaInsets();
```

---

## 📄 License

This project is proprietary and confidential. Unauthorized copying, distribution, or use is strictly prohibited.

---

## 🤝 Support

For support, email domicorp14@gmail.com or join our community chat.

---

<p align="center">
  Built with ❤️ by the DOMICOOP Team
</p>
