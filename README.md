# Last Stand — Campus Siege
[Play Campus Siege](https://campus-siege.vercel.app/) on a laptop or phone. Open web/index.html for local play.

## Automatic deployment
Push to main to update production on Vercel. The GitHub integration runs node check.cjs before publishing the web directory. Run the same command locally to check scripts and asset directories.

## Playing with friends
1. Select Play online and enter a callsign. One player selects Create room and shares the six-character code privately.
2. Other players open the same site, enter their own names and select Join room. Enter the code before the host starts.
3. Choose Start 3D to play in real time. Click the scene to capture the mouse. Move with WASD and look with the mouse. Hold right click to zoom and left click to fire at the crosshair. Esc releases the pointer. On touchscreens use the joystick, swipe to look, tap Aim to toggle sights, hold Fire and tap Reload to refill. After elimination, use Q/E or tap the spectator arrows to change teammates. Press R to reload. Walk over a green crate to heal. Reach the central H together before the five-minute pickup. The first survivor there after the countdown triggers extraction. Classic turn mode is available separately.
4. Keep the host tab active. A disconnected player drops out in 3D. In classic mode the host controls empty slots. Closing or reloading the host tab ends the room. The host can return everyone to the lobby after a match.

## Networking
The web game is implemented separately in JavaScript. The host browser manages game state and validates moves. PeerJS 1.5.5 uses its public signaling service and WebRTC data channels. Internet access is required. Peer connections may expose network addresses to participants. Anyone with the code can join an open slot. Use trusted groups. Firewalls or signaling downtime can block connections. This version does not provide persistent rooms, account authentication or host migration.

## Native C
The independent console game is in native/survival.c. Build and run in Ubuntu with:
    gcc -std=c17 -Wall -Wextra native/survival.c -o ~/survival
    ~/survival



## 3D assets
The web/models directory contains 13 locally hosted GLB models, an EXR panorama and model credits. Keep the credits and license notices with the web build. For direct file opening, keep local-models.js alongside the web folder. HTTP builds load the individual model files instead. The lobby and match retain procedural fallback geometry. Four roles share three character meshes. The architecture is exterior scenery.
The 3D mission opens with a nine-second helicopter supply drop. The host can skip it for everyone. The orange crate heals and reloads living players once. Nearby zombies have live HP bars above their heads.
Audio starts after interaction. The Audio panel saves local music and effect volumes. M toggles mute. The web build uses audio/*.mp3. Keep local-audio.js next to local-models.js for file-based playback. The original instrumental loop and effects were generated with Sound.

## Multiplayer smoke test
With Node.js and Edge installed, run `npm install --no-save --no-package-lock playwright-core` and then `node tests/coop.cjs`. Set GAME_URL to override the production URL or BROWSER_CHANNEL to select another installed Chromium channel. The test uses two isolated browser contexts with desktop and emulated touch controls. It creates temporary rooms in both hosting directions, interrupts signaling, and checks movement and firing across WebRTC. Physical devices and separate networks still need independent testing.

## Baked campus lighting
Run `node bake.cjs` from the repository root with Edge and playwright-core installed after changing the layout or source photos. Commit the generated web/material-data.js. The bake projects static geometry at 1.4 m per floor, traces 48 horizontal rays per probe and computes three diffuse bounces using wall colors. A shared atlas stores the courtyard and floor lighting. These slices approximate vertical lighting and exclude moving objects. Photo luminance provides estimated tangent slopes and roughness packed into RGB. The game loads the baked data directly.
