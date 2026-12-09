// The cut: hook → problem → turn → solution (Acts A, B) → the way in.
//   0.00  H      hook: an agent idle for 47 minutes, buried under the day          (hookH.js)
//   5.60  P      problem: three terminal bars and the time-lost meter                (Act C r 4.40 - 8.30)
//   9.50  T      turn: "What if your agent could tap you on the shoulder?"           (hookH.js)
//  11.30  A      solution: Bloub's island answers your agents                         (actA.js)
//  23.00  B      solution: Bloub and the other bots, watching for you                 (actB.js)
//  37.55  E      the logo, the line, the repository                                   (Act C r 10.95 - 15.65)
actC('P', 5.6, 9.5, 4.40, { mode: 'problem', txt: ['> AGENT_PAUSED', '< NEEDS_YOUR_OK', '> NOBODY_ANSWERED'], meter: 'TIME_LOST' });
turnScene(9.5);
actC('E', 37.55, 42.25, 10.95, { mode: 'end' });
