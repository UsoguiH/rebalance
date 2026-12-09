// The cut: hook → problem → turn → solution → the way in.
//   0.00   A   hook: "Give your Bloub an island"; its own home, answers your agents, watches your limits  (actA.js)
//   9.10   P   problem: three terminal bars, the time-lost meter                                       (Act C r 4.40 - 8.30)
//  13.00   T   turn: "What if your agent could tap you on the shoulder?"                                (turn.js)
//  14.80   B   solution: Meet Bloub; it watches your agents, answers for you, brings the file           (actB.js)
//  29.35   E   the logo, the line, the repository                                                      (Act C r 10.95 - 15.65)
actC('P', 9.1, 13.0, 4.40, { mode: 'problem', txt: ['> AGENT_PAUSED', '< NEEDS_YOUR_OK', '> NOBODY_ANSWERED'], meter: 'TIME_LOST' });
turnScene(13.0);
actC('E', 29.35, 34.05, 10.95, { mode: 'end' });
