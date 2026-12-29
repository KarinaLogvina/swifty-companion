# Swifty Companion

Mobile app (Expo, React Native, TypeScript) that shows a 42 student's profile.

## Setup
1. Create an application at https://profile.intra.42.fr/oauth/applications/new
   (redirect URI: any value, for example `http://localhost`; scope: public).
2. Copy `.env.example` to `.env` and paste the UID and SECRET.
3. `nvm use && npm install`

## Run
- `npx expo start`, then press `a` (Android) or `i` (iOS Simulator, needs Xcode).
- On a real phone: install Expo Go and scan the QR code (same Wi-Fi).

After editing `.env`, restart with `npx expo start --clear`.

## Code
- `src/api.ts`: OAuth2 token (cached, renewed on expiry) and user request.
- `src/app/index.tsx`: search screen.
- `src/app/user/[login].tsx`: profile screen.
- `src/components/`: avatar (tap to enlarge), progress bar, collapsible section, project filters.
- `src/theme.ts`: colors.
