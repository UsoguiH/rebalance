# Emberline

From the project root run `npm start`. The links below use port 8080. To make the offline studio page, run `npm run build`. Paths to the site files below are relative to `site/`.
 
## Try the assistant

- [Mobile view](http://127.0.0.1:8080/?mobile&services) and [Web view](http://127.0.0.1:8080/?web&services) start on the hero and open the services conversation. With no flags the page chooses the layout from the screen orientation.
- [Mobile hero](http://127.0.0.1:8080/?mobile&hero) and [Web hero](http://127.0.0.1:8080/?web&hero) wait for a press on **Ask AI**. The button slides down and expands into the message field.
- Swipe horizontally through the service illustrations or use the arrows. Select a service to expand it. **All services** restores the gallery at the same position. **Pricing** opens a plan comparison.
- Tap the glowing character beside Emberline in the latest reply to switch between the two reactions. The white tab above the conversation expands to show **Clear** once a message is sent. Tap **Clear** to reset the conversation. Drag down on the tab, tap **Close**, or press Escape to collapse the chat. Reopen it to continue the conversation.
- Select **Our work** and play the launch. The page scrolls through the transition: the blue wave becomes a wireframe phone, the first screen fills in, the app switches to the run screen, and the phone pulls back into a card on the light page.

The assistant uses local demonstration replies and example pricing. It recognizes English and some Arabic keywords. Messages stay in memory on this page. No AI, booking, or feedback service is connected. The navigation and app screen in the hero film are part of the animation.

## Adjust the interaction

The position, width and panel height have separate damped spring responses in `chat.js`. The opening lasts 975 ms. The pill dips slightly on press, glides toward the center and then widens. The panel follows it up from below. The return takes 575 ms after the conversation folds away. A reduced-motion preference skips the springs, stops the idle wave and disables haptics. Supported touch browsers can give 5 to 10 ms of feedback via the Vibration API. The interaction also works without vibration.

Edit the questions and service descriptions in `answers.js`. The service cards, icons and price plans are in `collection.js`. The chat shell and styles are in `index.html`. The idle hero runs in `idle.js`.

The six transparent WebP illustrations were modeled and rendered with Blender 4.3 and Cycles. To render them again run the following command from the project root. The script writes the WebP files beside itself. Copy the new files to `site/art/` with the prefix `service-` to replace the original renders.

```sh
blender -b -t 2 -P tools/sculptures.py -- 420 128 product website branding video development ai
```

## Film playback

On the site, the transition follows the page scroll. `?manual&mobile` or `?manual&web` opens the live canvas renderer with transport controls, for checking frames before you export them.

## Edit

The widescreen stage measures 1920 × 1008. The portrait stage measures 1280 × 1680 with extra space on both sides to fill different display widths. Both run for 306 frames at 60 fps. Frame numbers start at zero.

- `renderer.js` shades the moving wave in blue using sampled light profiles and draws the hero. `motion.json` contains the motion tracks and wave contours. `art/lines.gz` holds the sparse wireframe strokes.
- `finale.js` draws everything from frame 147: the wireframe phone, the fill sweep that reveals the first screen (166–210), the switch to the second screen (226–230), the teal shell, and the pullback into the card (252–304). Its timing curves were measured frame by frame from the reference.
- `launch.js`, `tracks.js`, `pin.js` and `flip.js` animate the service objects and the projected Emberline mark.
- `player.js` ties the page scroll to the frame number. `sequence.js` loads, decodes and draws the WebP frames.
- `portrait.js` sets the mobile typography and camera framing and aligns the moving phone shell with its wireframe.

## Export

Set up Playwright, Chromium and FFmpeg with libx264 as described in the [project guide](../README.md). With `npm start` running, use `npm run export:web` and `npm run export:mobile` to regenerate the videos. Rebuild the offline HTML with `npm run build` after changing the animation.

See [SOURCES.md](../SOURCES.md) for reference materials, artwork and font credits.

## Character and mobile motion

The visual reference for the new glass character was supplied with the request. The orb and eyes are drawn procedurally in `orb.js`. The two gestures use their own animation clock in `reactions.js` and `mascot.js`. Only the portrait camera scales the initial displacement, travel speed and brightness in `glow.js`. The existing Web view wave profile is unchanged. The scene frames carry the resting icon. Use the browser page to try the reactions.
