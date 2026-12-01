# The Last Voicemail

A short top-down pixel-art story game about coming home.

Ethan Miller returns to his childhood house three weeks after his mother's funeral. Through
voicemails, old photographs and playable memories, he slowly says the things he never said.

## Play

No install, no build step, no server:

1. Download this repository (Code -> Download ZIP) and unzip it.
2. Open `index.html` in a browser (Chrome, Edge, Firefox or Safari).

If your browser asks about fullscreen, allow it - the game fills the screen best in landscape.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Walk | WASD / arrow keys | on-screen joystick |
| Interact / advance text | E, Space or Enter | E button, or tap the text |
| Pause, save, load | Esc or P | II button |

Saving gives you a four-digit code. Enter it under Load Game (or use Continue on the title
screen) to return to that point in the story.

## Contents

```
index.html           the game page
js/engine.js         loop, input, audio, dialogue, camera
js/art.js            pixel art: characters, furniture, buildings
js/rooms-outdoor.js  yard, neighbourhood, swing memories, ending walk
js/rooms-indoor.js   house, birthday memory, morning
js/rooms-upstairs.js old bedroom, argument memory, Mom's room
js/story.js          story beats, checkpoints, save codes
js/main.js           menus, pause, save/load UI, touch controls
```
