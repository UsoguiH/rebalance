import { AnimatePresence, motion } from "framer-motion";

// Play and pause: the inner shapes of "play-circle-solid" and "pause-circle-solid" from the
// Pikaicons free pack (@pikaicons/core-free), taken out of their circles.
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

const PLAY =
  "M13.322 9.66c-.593-.381-1.052-.677-1.426-.871-.374-.195-.7-.31-1.02-.287a1.75 1.75 0 0 0-1.277.697c-.192.257-.272.593-.31 1.013-.039.42-.039.966-.039 1.67v.236c0 .704 0 1.25.038 1.67.039.42.119.756.311 1.013.304.407.77.66 1.276.697.32.023.647-.092 1.021-.287s.833-.49 1.425-.87l.185-.12c.513-.329.913-.586 1.206-.814.295-.23.51-.453.626-.726a1.75 1.75 0 0 0 0-1.362c-.115-.273-.331-.496-.626-.726-.293-.228-.693-.485-1.206-.815z";
const PAUSE = "M10.418 8.9a1 1 0 0 0-2 0v6.2a1 1 0 1 0 2 0zm5.165 0a1 1 0 1 0-2 0v6.2a1 1 0 1 0 2 0z";

/** Pause while it plays, play while it's paused; the two shapes swap with a small spring. */
export function PlayPause({ playing, size = 22 }: { playing: boolean; size?: number }) {
  return (
    <span style={{ position: "relative", display: "block", width: size, height: size }}>
      <AnimatePresence initial={false}>
        <motion.svg
          key={playing ? "pause" : "play"}
          viewBox={playing ? "7 7 10 10" : "7.1 7 10 10"}
          width={size}
          height={size}
          initial={{ scale: 0.4, opacity: 0, rotate: playing ? -30 : 30 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ type: "spring", stiffness: 520, damping: 26 }}
          style={{ position: "absolute", inset: 0, display: "block" }}
          aria-hidden
        >
          <path d={playing ? PAUSE : PLAY} fill="currentColor" fillRule="evenodd" />
        </motion.svg>
      </AnimatePresence>
    </span>
  );
}
