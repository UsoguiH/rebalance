import { AnimatePresence, motion } from "framer-motion";

// Pause: the inner shape of "pause-circle-solid" from the Pikaicons free pack
// (@pikaicons/core-free), taken out of its circle.
//
// MIT License
//
// Copyright (c) 2026 Pikaicons
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

// Play is our own: an even triangle whose corners are rounded by a round-joined stroke,
// sized to sit with the pause bars.
const PLAY = "M9.9 8.5L9.9 15.5L15.9 12Z";
const PAUSE = "M10.418 8.9a1 1 0 0 0-2 0v6.2a1 1 0 1 0 2 0zm5.165 0a1 1 0 1 0-2 0v6.2a1 1 0 1 0 2 0z";

/** Pause while it plays, play while it's paused; the two shapes swap with a small spring. */
export function PlayPause({ playing, size = 22 }: { playing: boolean; size?: number }) {
  return (
    <span style={{ position: "relative", display: "block", width: size, height: size }}>
      <AnimatePresence initial={false}>
        <motion.svg
          key={playing ? "pause" : "play"}
          viewBox="7 7 10 10"
          width={size}
          height={size}
          initial={{ scale: 0.4, opacity: 0, rotate: playing ? -30 : 30 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ type: "spring", stiffness: 520, damping: 26 }}
          style={{ position: "absolute", inset: 0, display: "block" }}
          aria-hidden
        >
          {playing ? (
            <path d={PAUSE} fill="currentColor" fillRule="evenodd" />
          ) : (
            <path d={PLAY} fill="currentColor" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
          )}
        </motion.svg>
      </AnimatePresence>
    </span>
  );
}
