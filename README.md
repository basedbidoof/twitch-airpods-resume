# Twitch AirPods Resume

Userscript that fixes Twitch live streams not resuming after AirPods reinsertion, a stem press, or media keys.

[Install from Greasy Fork](https://greasyfork.org/scripts/613557-twitch-airpods-resume)

## The problem

When you take an AirPod out, Twitch pauses the live stream. When you put it back in, press the stem, or hit a media key, the browser sends a play command, but Twitch's live player has already reset the stream, so it stays stuck and you have to click play by hand.

## The fix

The script swaps Twitch's Media Session play and pause handlers for ones that click Twitch's own player buttons, which reconnects the live stream properly.

## Behavior

- It doesn't poll or run in the background.
- It only acts when a play or pause command comes in.
- It skips muted preview players.
- It won't pause a stream that's already playing.

## Install

Install from [Greasy Fork](https://greasyfork.org/scripts/613557-twitch-airpods-resume), or by adding the `.user.js` file to your userscript manager.

Tested with Safari on macOS and AirPods Pro using the Userscripts extension. It should also work with Tampermonkey or Violentmonkey.

## Bug reports

Bug reports go in this repo's issues.

## License

MIT
