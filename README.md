# Ashfall — The Fuji Highlands

Single-player browser samurai game featuring Haru’s story, interactive training, a memorial sequence, five Highlands bosses with guards, breathing forms, checkpoints, and desktop/touch controls.

Play the deployed game: https://ashfall-rift-chronicles.handyclock16384.chatgpt.site/

## Run locally

Requires Python 3. From this folder run:

```sh
python -m http.server 3000 --directory dist
```

Open http://localhost:3000 in your browser.

## Controls

WASD moves, mouse or arrow keys orbit the outdoor camera, Space attacks, R locks on, Shift dodges, G blocks, F activates your form, E interacts, and P pauses. Mobile uses a joystick, drag-to-look and action buttons.

## Project layout

- `dist/`: editable game source and assets, served directly without a build step.
- `worker/handler.js`: static asset handler with security headers.
- `scripts/build-release.py`: generates `dist/server/index.js` for a Cloudflare Worker. It does not deploy anything.
- `tests/`: existing Python Playwright checks. They expect the local server on port 3000 and Chromium at `/usr/bin/chromium`.
- `FULL_GAME_PLAN.md`: design notes, including future work rather than a promise of shipped features.

## Validation

Camera orbit, touch emulation, five Highlands encounters, rewards, checkpoint reload and chapter progression were checked during the latest game update. Physical Android testing remains unverified.

## Hosting and saves

This repository is a source backup. GitHub upload does not deploy or move the existing live website. Saves are browser-local. Deployment account configuration and Git history are omitted from this export.

## Assets and permissions

Characters, effects and game sounds were created for this project. Public source visibility does not grant an open-source license. No open-source license has been selected. Promotional videos are delivered separately.
