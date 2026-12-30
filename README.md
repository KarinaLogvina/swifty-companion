# Swifty Companion

Mobile app (Expo, React Native, TypeScript) that shows a 42 student's profile.

## Setup
1. Create an application at https://profile.intra.42.fr/oauth/applications/new
   (redirect URI: any value, for example `http://localhost`; scope: public).
2. Run `make install`, then paste the UID and SECRET into `.env`.

Needs Node 22.13 or newer.

## Run
| Command | What it does |
|---|---|
| `make start` | Start the server; scan the QR code with Expo Go on a phone |
| `make ios` | iOS Simulator (Mac with Xcode) |
| `make emulator`, then `make android` | Android emulator |
| `make check` | Check the types |
| `make` | List all commands |

On a school Linux computer, clone the project on a large disk, then run
`make setup-android` once. It downloads several GB into `../swifty-tools`.

After editing `.env`, restart with `make start`.

## Code
- `src/api.ts`: OAuth2 token (cached, renewed on expiry) and user request.
- `src/app/index.tsx`: search screen.
- `src/app/user/[login].tsx`: profile screen.
- `src/components/`: avatar (tap to enlarge), progress bar, collapsible section, project filters.
- `src/theme.ts`: colors.
