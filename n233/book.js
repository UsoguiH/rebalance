// The booking calendar that "Let's Talk" turns the page into: the scheduler flow
// B2B teams use for a first call, cut down by Hick's law so each screen asks one
// question with as few choices as it needs:
//
//   1. Pick a day: one big month calendar; only days with open times can be pressed.
//   2. Pick a time: the day's times split into Morning and Afternoon, one half at a
//      time, and a single Continue.
//   3. Your details: Google's Material outlined text fields (material.js), with
//      rounded corners.
//   4. Booked: the summary, Add to calendar (.ics) and Back to home.
//
// Booked times are kept: published as a Claude artifact with the db capability, each
// booked slot is saved under slots/<start time>, and every visitor's calendar leaves
// it out. Only the time is shared, never the name or email. Opened on its own, the
// page remembers bookings for the visit.
//
// The distortion wave pictures this view as it carries it in (capture.ts), so it
// keeps to that code's rules: no ::before/::after, no backdrop filters, an opaque
// background. Icons are inline SVG.
(function () {
  const root = document.getElementById("book");
  const inner = document.getElementById("bookInner");
  const scroller = root.querySelector(".bk-scroll");

  const EVENT = {
    org: "Scout 07.",
    title: "Lead strategy call",
    minutes: 30,
    blurb: "We map the first 50 accounts your agent would go after, and how it reaches them.",
  };

  const ICON = {
    back: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    prev: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M14.5 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9.5 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    video: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="6.5" width="12.5" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 10.5l5-3v9l-5-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    globe: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 12h17M12 3.5c2.6 2.6 3.6 5.4 3.6 8.5s-1 5.9-3.6 8.5c-2.6-2.6-3.6-5.4-3.6-8.5s1-5.9 3.6-8.5z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    person: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4.5 20c1.2-3.6 4-5.3 7.5-5.3s6.3 1.7 7.5 5.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    target: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  // ---------- time zones ----------
  const here = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch (e) {
      return "UTC";
    }
  })();
  const ZONES = [here, "America/Los_Angeles", "America/New_York", "Europe/London", "Europe/Berlin", "Asia/Dubai", "Asia/Riyadh", "Asia/Singapore", "Australia/Sydney"].filter(
    (z, i, a) => a.indexOf(z) === i,
  );

  // minutes east of UTC for a zone at an instant
  function offsetOf(ms, tz) {
    const parts = {};
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })
      .formatToParts(new Date(ms))
      .forEach((p) => (parts[p.type] = p.value));
    const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute);
    return Math.round((asUtc - Math.floor(ms / 60000) * 60000) / 60000);
  }
  // the instant of a wall-clock time in a zone
  function zoned(y, m, d, h, mi, tz) {
    let ms = Date.UTC(y, m, d, h, mi);
    for (let i = 0; i < 2; i++) ms = Date.UTC(y, m, d, h, mi) - offsetOf(ms, tz) * 60000;
    return ms;
  }
  const city = (tz) => tz.split("/").pop().replace(/_/g, " ");
  const nowIn = (tz) => new Date().toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }).replace(" ", "").toLowerCase();
  const zoneLabel = (tz) => `${city(tz)} (${nowIn(tz)})`;

  // ---------- availability ----------
  // Weekdays from tomorrow for eight weeks, 9:00 to 17:00, with some days and times
  // already taken in the team's calendar (a small hash keeps them the same on every
  // visit), less every slot someone has booked here.
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastDay = new Date(today);
  lastDay.setDate(lastDay.getDate() + 56);
  const hash = (n) => {
    n = (n ^ 61) ^ (n >>> 16);
    n = Math.imul(n, 9);
    n ^= n >>> 4;
    n = Math.imul(n, 0x27d4eb2d);
    return (n ^ (n >>> 15)) >>> 0;
  };
  const key = (y, m, d) => y * 10000 + (m + 1) * 100 + d;
  const taken = new Set(); // start instants (ms, as strings) of booked slots
  const slotId = (y, m, d, t) => String(zoned(y, m, d, Math.floor(t / 60), t % 60, state.tz));

  function slotsFor(y, m, d) {
    const day = new Date(y, m, d);
    const wd = day.getDay();
    if (day <= today || day > lastDay || wd === 0 || wd === 6) return [];
    const k = key(y, m, d);
    if (hash(k) % 6 === 0) return []; // the team's day is full
    const out = [];
    for (let t = 9 * 60; t <= 16 * 60 + 30; t += 30) if (hash(k * 97 + t) % 5 > 1 && !taken.has(slotId(y, m, d, t))) out.push(t);
    return out;
  }

  // ---------- state ----------
  const state = { step: "date", year: 0, month: 0, day: null, half: "am", time: null, tz: here, form: { name: "", email: "", site: "", ideal: "" }, notice: "" };
  function firstOpenMonth() {
    for (let i = 1; i < 60; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      if (slotsFor(d.getFullYear(), d.getMonth(), d.getDate()).length) return [d.getFullYear(), d.getMonth()];
    }
    return [today.getFullYear(), today.getMonth()];
  }
  function resetState() {
    const [y, m] = firstOpenMonth();
    Object.assign(state, { step: "date", year: y, month: m, day: null, half: "am", time: null, notice: "" });
  }

  // ---------- formatting ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const monthName = (y, m) => new Date(y, m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const dayName = (y, m, d) => new Date(y, m, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const shortDay = (y, m, d) => new Date(y, m, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const fullDay = (y, m, d) => new Date(y, m, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const clock = (t) => {
    const h = Math.floor(t / 60), mi = t % 60;
    return `${((h + 11) % 12) + 1}:${String(mi).padStart(2, "0")}${h < 12 ? "am" : "pm"}`;
  };
  const span = (t) => `${clock(t)} – ${clock(t + EVENT.minutes)}`;

  // ---------- views ----------
  // one compact line on top of every step: back, what this is, how long
  function top(backLabel, sub) {
    return `
      <div class="bk-top">
        <button class="bk-back" type="button" data-act="back" aria-label="${backLabel}">${ICON.back}</button>
        <div class="bk-top-text">
          <p class="bk-top-title">${EVENT.title}</p>
          <p class="bk-top-sub">${sub}</p>
        </div>
      </div>`;
  }

  function viewDate() {
    const { year: y, month: m } = state;
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const canPrev = new Date(y, m, 1) > new Date(today.getFullYear(), today.getMonth(), 1);
    const canNext = new Date(y, m + 1, 1) <= lastDay;
    let cells = "";
    for (let i = 0; i < first; i++) cells += '<span class="bk-day is-pad"></span>';
    for (let d = 1; d <= days; d++) {
      const open = slotsFor(y, m, d).length > 0;
      const isToday = y === today.getFullYear() && m === today.getMonth() && d === today.getDate();
      const label = dayName(y, m, d) + (open ? ", times available" : ", no times");
      cells += open
        ? `<button class="bk-day is-open" type="button" data-day="${d}" aria-label="${label}">${d}</button>`
        : `<span class="bk-day${isToday ? " is-today" : ""}" aria-label="${label}">${d}${isToday ? '<i class="bk-dot"></i>' : ""}</span>`;
    }
    const zones = ZONES.map((z) => `<option value="${esc(z)}"${z === state.tz ? " selected" : ""}>${esc(zoneLabel(z))}</option>`).join("");
    return `
      ${top("Back to home", `${EVENT.minutes} min · Video call`)}
      <h2 class="bk-ask">Pick a day</h2>
      ${state.notice ? `<p class="bk-notice" role="status">${esc(state.notice)}</p>` : ""}
      <div class="bk-month">
        <button class="bk-nav" type="button" data-act="prev" aria-label="Previous month"${canPrev ? "" : " disabled"}>${ICON.prev}</button>
        <span class="bk-month-name">${monthName(y, m)}</span>
        <button class="bk-nav" type="button" data-act="next" aria-label="Next month"${canNext ? "" : " disabled"}>${ICON.next}</button>
      </div>
      <div class="bk-week" aria-hidden="true"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
      <div class="bk-days">${cells}</div>
      <label class="bk-tz">
        ${ICON.globe}
        <span class="bk-tz-text">Times in</span>
        <select class="bk-tz-select" data-act="tz" aria-label="Time zone">${zones}</select>
      </label>`;
  }

  function viewTime() {
    const { year: y, month: m, day: d } = state;
    const all = slotsFor(y, m, d);
    const am = all.filter((t) => t < 12 * 60);
    const pm = all.filter((t) => t >= 12 * 60);
    // only one half on screen at a time; start on a half that has times
    if (state.half === "am" && !am.length) state.half = "pm";
    if (state.half === "pm" && !pm.length) state.half = "am";
    const shown = state.half === "am" ? am : pm;
    const tab = (h, label, n) =>
      `<button class="bk-seg-btn" type="button" role="tab" data-half="${h}" aria-selected="${state.half === h}"${n ? "" : " disabled"}>${label}<span class="bk-seg-n">${n}</span></button>`;
    const slots = shown
      .map((t) => `<button class="bk-slot${t === state.time ? " is-picked" : ""}" type="button" data-time="${t}" aria-pressed="${t === state.time}">${clock(t)}</button>`)
      .join("");
    return `
      ${top("Back to days", `${EVENT.minutes} min · Video call`)}
      <h2 class="bk-ask">${dayName(y, m, d)}</h2>
      <p class="bk-hint">${ICON.globe}<span>${esc(zoneLabel(state.tz))}</span></p>
      ${state.notice ? `<p class="bk-notice" role="alert">${esc(state.notice)}</p>` : ""}
      <div class="bk-seg" role="tablist" aria-label="Part of the day">
        ${tab("am", "Morning", am.length)}
        ${tab("pm", "Afternoon", pm.length)}
      </div>
      <div class="bk-slots" role="tabpanel">${slots}</div>
      <div class="bk-bar">
        <md-filled-button class="bk-cta" data-act="confirm-time"${state.time == null ? " disabled" : ""}>${state.time == null ? "Pick a time" : `Continue with ${clock(state.time)}`}</md-filled-button>
      </div>`;
  }

  function viewDetails() {
    const { year: y, month: m, day: d, time: t } = state;
    const f = state.form;
    return `
      ${top("Back to times", `${shortDay(y, m, d)} · ${span(t)}`)}
      <h2 class="bk-ask">Your details</h2>
      <p class="bk-hint">${ICON.globe}<span>${esc(zoneLabel(state.tz))} · Video call</span></p>
      <form class="bk-form" novalidate>
        <md-outlined-text-field name="name" label="Name" required autocomplete="name" value="${esc(f.name)}"></md-outlined-text-field>
        <md-outlined-text-field name="email" label="Work email" type="email" required autocomplete="email" value="${esc(f.email)}"></md-outlined-text-field>
        <md-outlined-text-field name="site" label="Company website" type="url" placeholder="yourcompany.com" supporting-text="Optional" value="${esc(f.site)}"></md-outlined-text-field>
        <md-outlined-text-field name="ideal" label="Who is your ideal client?" type="textarea" rows="3" supporting-text="Optional, e.g. Series A SaaS teams in Europe" value="${esc(f.ideal)}"></md-outlined-text-field>
        ${state.notice ? `<p class="bk-notice" role="alert">${esc(state.notice)}</p>` : ""}
        <md-filled-button class="bk-cta" type="submit">Schedule call</md-filled-button>
      </form>`;
  }

  function viewDone() {
    const f = state.form;
    return `
      <div class="bk-done">
        <span class="bk-check">${ICON.check}</span>
        <h2 class="bk-ask">You’re booked</h2>
        <p class="bk-done-note">Thanks, ${esc(f.name.trim().split(/\s+/)[0] || "there")}. Add the call to your calendar so it doesn’t slip.</p>
      </div>
      <ul class="bk-summary">
        <li>${ICON.person}<span>${EVENT.title} with ${EVENT.org}</span></li>
        <li>${ICON.cal}<span>${span(state.time)}, ${fullDay(state.year, state.month, state.day)}</span></li>
        <li>${ICON.globe}<span>${esc(zoneLabel(state.tz))}</span></li>
        <li>${ICON.video}<span>Video call, ${EVENT.minutes} min</span></li>
        <li>${ICON.target}<span>${EVENT.blurb}</span></li>
      </ul>
      <md-filled-button class="bk-cta" data-act="ics">Add to calendar</md-filled-button>
      <p class="bk-note" role="status"></p>
      <button class="bk-secondary" type="button" data-act="home">Back to home</button>`;
  }

  function render(focusSel) {
    inner.innerHTML = { date: viewDate, time: viewTime, details: viewDetails, done: viewDone }[state.step]();
    inner.dataset.step = state.step;
    const el = focusSel && inner.querySelector(focusSel);
    if (el) el.focus({ preventScroll: true });
  }

  function go(step, focusSel, notice) {
    state.step = step;
    state.notice = notice || "";
    render(focusSel);
    scroller.scrollTop = 0;
  }

  // ---------- booked slots, kept between visits ----------
  // slots/<start instant> in the artifact's db, read by every visitor
  let db = null;
  const claudeUse = window.claude && typeof window.claude.use === "function" ? (name) => window.claude.use(name).catch(() => null) : null;
  if (claudeUse) {
    claudeUse("db").then((ns) => {
      if (!ns) return;
      db = ns;
      try {
        db.collection("slots").onSnapshot(
          (snap) => {
            taken.clear();
            snap.docs.forEach((doc) => taken.add(doc.id));
            // the open days and times follow; the form and the confirmation stay put
            if (state.step === "date" || state.step === "time") {
              if (state.step === "time" && state.time != null && taken.has(slotId(state.year, state.month, state.day, state.time))) state.time = null;
              render();
            }
          },
          () => {},
        );
      } catch (e) {
        db = null;
      }
    });
  }

  async function book() {
    const { year: y, month: m, day: d, time: t } = state;
    const id = slotId(y, m, d, t);
    if (taken.has(id)) return false;
    if (db) {
      // a refused or slow save (a viewer without write access, no network) still books
      // the call on this screen; only the shared list of taken times misses it
      const within = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 8000))]);
      const ref = db.collection("slots").doc(id);
      let snap = null;
      try {
        snap = await within(ref.get());
      } catch (e) {}
      if (snap && snap.exists) {
        taken.add(id);
        return false;
      }
      try {
        await within(ref.set({ start: +id, minutes: EVENT.minutes, bookedAt: Date.now() }));
      } catch (e) {}
    }
    taken.add(id);
    return true;
  }

  // ---------- the calendar file ----------
  // resolved early, so the save can run inside the viewer's click
  const downloads = claudeUse ? claudeUse("downloads") : null;
  function note(text) {
    const el = inner.querySelector(".bk-note");
    if (el) el.textContent = text;
  }

  function downloadIcs() {
    const { year: y, month: m, day: d, time: t, tz } = state;
    const start = zoned(y, m, d, Math.floor(t / 60), t % 60, tz);
    const end = start + EVENT.minutes * 60000;
    const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const text = (s) => s.replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Scout 07.//Lead strategy call//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${start}-${Math.random().toString(36).slice(2)}@scout07`,
      `DTSTAMP:${stamp(Date.now())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${text(EVENT.title + " with " + EVENT.org)}`,
      `DESCRIPTION:${text(EVENT.blurb + (state.form.ideal ? "\nIdeal client: " + state.form.ideal : ""))}`,
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
    const filename = "lead-strategy-call.ics";
    // Published as a Claude artifact, files go through the viewer's downloads
    // capability (it asks the viewer first); opened on its own, a plain download.
    if (downloads) {
      downloads
        .then((ns) => {
          if (!ns) throw { code: "unavailable" };
          return ns.save({ filename, data: ics });
        })
        .then(() => note(""))
        .catch((err) => {
          const code = err && err.code;
          if (code === "declined") return note("");
          if (code === "rate_limited") return note("One moment, then try again.");
          note("Saving files isn’t available here. Open the page in a browser to add it.");
        });
      return;
    }
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- the form ----------
  const field = (name) => inner.querySelector(`md-outlined-text-field[name="${name}"]`);
  function check() {
    const f = state.form;
    const problems = [
      ["name", !f.name.trim() && "Please add your name"],
      ["email", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()) && "Please add a valid work email"],
    ];
    let firstBad = null;
    for (const [name, msg] of problems) {
      const el = field(name);
      if (!el) continue;
      el.error = !!msg;
      el.errorText = msg || "";
      if (msg && !firstBad) firstBad = el;
    }
    return firstBad;
  }

  let busy = false;
  async function submit() {
    if (busy) return;
    const bad = check();
    if (bad) {
      bad.focus();
      return;
    }
    busy = true;
    const button = inner.querySelector('md-filled-button[type="submit"]');
    if (button) {
      button.disabled = true;
      button.textContent = "Booking…";
    }
    let ok = false;
    try {
      ok = await book();
    } catch (e) {
      busy = false;
      state.notice = "We couldn’t save the booking. Please try again.";
      render();
      return;
    }
    busy = false;
    if (!ok) {
      // someone else got there first
      state.time = null;
      go("time", ".bk-slot", "That time was just booked. Please pick another.");
      return;
    }
    go("done", '[data-act="ics"]');
  }

  // ---------- events ----------
  let onClose = () => {};

  inner.addEventListener("click", (e) => {
    const b = e.target.closest("button, md-filled-button");
    if (!b || b.disabled) return;
    const act = b.dataset.act;
    if (act === "back") {
      if (state.step === "date") onClose();
      else if (state.step === "time") go("date", `[data-day="${state.day}"]`);
      else if (state.step === "details") go("time", ".bk-slot.is-picked");
    } else if (act === "prev" || act === "next") {
      const dm = act === "prev" ? -1 : 1;
      const dt = new Date(state.year, state.month + dm, 1);
      state.year = dt.getFullYear();
      state.month = dt.getMonth();
      render(`[data-act="${act}"]`);
    } else if (b.dataset.day) {
      state.day = +b.dataset.day;
      state.time = null;
      state.half = "am";
      go("time", ".bk-slot");
    } else if (b.dataset.half) {
      state.half = b.dataset.half;
      state.notice = "";
      render(`[data-half="${state.half}"]`);
    } else if (b.dataset.time) {
      state.time = +b.dataset.time;
      state.notice = "";
      render(`[data-time="${state.time}"]`);
    } else if (act === "confirm-time") {
      go("details", 'md-outlined-text-field[name="name"]');
    } else if (act === "ics") {
      downloadIcs();
    } else if (act === "home") {
      onClose();
    }
  });

  inner.addEventListener("change", (e) => {
    if (e.target.dataset && e.target.dataset.act === "tz") {
      state.tz = e.target.value;
      render('[data-act="tz"]');
    }
  });

  inner.addEventListener("input", (e) => {
    const el = e.target;
    if (el.name in state.form) {
      state.form[el.name] = el.value;
      // the error goes as soon as the visitor starts fixing it
      if (el.error) {
        el.error = false;
        el.errorText = "";
      }
    }
  });

  inner.addEventListener("submit", (e) => {
    e.preventDefault();
    submit();
  });
  // Enter in a single-line field books, as in any form
  inner.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && state.step === "details" && e.target.matches && e.target.matches("md-outlined-text-field:not([type=textarea])")) {
      e.preventDefault();
      submit();
    }
  });

  resetState();
  render();

  window.Booking = {
    // back to the first step, for the next time the calendar opens
    reset() {
      resetState();
      render();
      scroller.scrollTop = 0;
    },
    get step() {
      return state.step;
    },
    onClose(fn) {
      onClose = fn;
    },
  };
})();
