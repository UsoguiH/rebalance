// The booking calendar that "Let's Talk" turns the page into: the scheduler flow
// B2B teams use for a first call. Pick a day on the month grid, pick a time, leave
// your details, and get a confirmation with a calendar file to add.
//
// It runs in the page alone: nothing is sent anywhere. The confirmation offers an
// .ics file, built here, for the visitor's own calendar.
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
    team: "Growth team",
    title: "Lead strategy call",
    minutes: 30,
    blurb: "We map the first 50 accounts your agent would go after, and how it reaches them.",
  };

  const ICON = {
    back: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    prev: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14.5 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9.5 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    video: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="6.5" width="12.5" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 10.5l5-3v9l-5-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    target: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    globe: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 12h17M12 3.5c2.6 2.6 3.6 5.4 3.6 8.5s-1 5.9-3.6 8.5c-2.6-2.6-3.6-5.4-3.6-8.5s1-5.9 3.6-8.5z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    person: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4.5 20c1.2-3.6 4-5.3 7.5-5.3s6.3 1.7 7.5 5.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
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
  function zoneLabel(tz) {
    const city = tz.split("/").pop().replace(/_/g, " ");
    const now = new Date().toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }).replace(" ", "").toLowerCase();
    return `${city} (${now})`;
  }

  // ---------- availability ----------
  // Weekdays from tomorrow for eight weeks, with some days and times already taken.
  // A small hash keeps the same days taken on every visit.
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

  function slotsFor(y, m, d) {
    const day = new Date(y, m, d);
    const wd = day.getDay();
    if (day <= today || day > lastDay || wd === 0 || wd === 6) return [];
    const k = key(y, m, d);
    if (hash(k) % 6 === 0) return []; // fully booked
    const out = [];
    for (let t = 9 * 60; t <= 16 * 60 + 30; t += 30) if (hash(k * 97 + t) % 5 > 1) out.push(t);
    return out;
  }

  // ---------- state ----------
  const state = { step: "date", year: 0, month: 0, day: null, time: null, tz: here, form: { name: "", email: "", site: "", ideal: "" }, error: "" };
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
    Object.assign(state, { step: "date", year: y, month: m, day: null, time: null, error: "" });
  }

  // ---------- formatting ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const monthName = (y, m) => new Date(y, m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const dayName = (y, m, d) => new Date(y, m, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const fullDay = (y, m, d) => new Date(y, m, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const clock = (t) => {
    const h = Math.floor(t / 60), mi = t % 60;
    return `${((h + 11) % 12) + 1}:${String(mi).padStart(2, "0")}${h < 12 ? "am" : "pm"}`;
  };
  const span = (t) => `${clock(t)} – ${clock(t + EVENT.minutes)}`;

  // ---------- views ----------
  function head(backLabel) {
    return `<button class="bk-back" type="button" data-act="back" aria-label="${backLabel}">${ICON.back}</button>`;
  }

  function hostBlock() {
    return `
      <div class="bk-host">
        <span class="bk-avatar" aria-hidden="true">S7</span>
        <div><p class="bk-org">${EVENT.org}</p><p class="bk-team">${EVENT.team}</p></div>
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
    return `
      ${head("Back to home")}
      ${hostBlock()}
      <h2 class="bk-title">${EVENT.title}</h2>
      <ul class="bk-meta">
        <li>${ICON.clock}<span>${EVENT.minutes} min</span></li>
        <li>${ICON.video}<span>Video call, link shared once booked</span></li>
        <li>${ICON.target}<span>${EVENT.blurb}</span></li>
      </ul>
      <div class="bk-rule"></div>
      <h3 class="bk-h">Select a date &amp; time</h3>
      <div class="bk-month">
        <button class="bk-nav" type="button" data-act="prev" aria-label="Previous month"${canPrev ? "" : " disabled"}>${ICON.prev}</button>
        <span class="bk-month-name">${monthName(y, m)}</span>
        <button class="bk-nav" type="button" data-act="next" aria-label="Next month"${canNext ? "" : " disabled"}>${ICON.next}</button>
      </div>
      <div class="bk-week" aria-hidden="true"><span>SUN</span><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span></div>
      <div class="bk-days">${cells}</div>
      ${zonePicker()}`;
  }

  function zonePicker() {
    const opts = ZONES.map((z) => `<option value="${esc(z)}"${z === state.tz ? " selected" : ""}>${esc(zoneLabel(z))}</option>`).join("");
    return `
      <div class="bk-tz">
        <span class="bk-tz-label">${ICON.globe}Time zone</span>
        <select class="bk-select" data-act="tz" aria-label="Time zone">${opts}</select>
      </div>`;
  }

  function viewTime() {
    const { year: y, month: m, day: d } = state;
    const slots = slotsFor(y, m, d)
      .map((t) =>
        t === state.time
          ? `<div class="bk-slot-pair"><span class="bk-slot is-picked">${clock(t)}</span><button class="bk-slot-next" type="button" data-act="confirm-time">Next</button></div>`
          : `<button class="bk-slot" type="button" data-time="${t}">${clock(t)}</button>`,
      )
      .join("");
    return `
      ${head("Back to dates")}
      <p class="bk-kicker">${EVENT.title} · ${EVENT.minutes} min</p>
      <h2 class="bk-title">${dayName(y, m, d)}</h2>
      <p class="bk-sub">${ICON.globe}<span>${esc(zoneLabel(state.tz))}</span></p>
      <div class="bk-slots">${slots}</div>`;
  }

  function summary() {
    const { year: y, month: m, day: d, time: t } = state;
    return `
      <ul class="bk-summary">
        <li>${ICON.cal}<span>${span(t)}, ${fullDay(y, m, d)}</span></li>
        <li>${ICON.globe}<span>${esc(zoneLabel(state.tz))}</span></li>
        <li>${ICON.video}<span>Video call, ${EVENT.minutes} min</span></li>
      </ul>`;
  }

  function viewDetails() {
    const f = state.form;
    return `
      ${head("Back to times")}
      <p class="bk-kicker">${EVENT.title}</p>
      <h2 class="bk-title">Enter details</h2>
      ${summary()}
      <form class="bk-form" novalidate>
        <label class="bk-field"><span>Name *</span><input name="name" autocomplete="name" value="${esc(f.name)}" required></label>
        <label class="bk-field"><span>Work email *</span><input name="email" type="email" autocomplete="email" value="${esc(f.email)}" required></label>
        <label class="bk-field"><span>Company website</span><input name="site" type="url" inputmode="url" placeholder="yourcompany.com" value="${esc(f.site)}"></label>
        <label class="bk-field"><span>Who is your ideal client?</span><textarea name="ideal" rows="3" placeholder="e.g. Series A SaaS teams in Europe hiring their first sales rep">${esc(f.ideal)}</textarea></label>
        ${state.error ? `<p class="bk-error" role="alert">${esc(state.error)}</p>` : ""}
        <button class="bk-primary" type="submit">Schedule call</button>
      </form>`;
  }

  function viewDone() {
    const f = state.form;
    return `
      <div class="bk-done">
        <span class="bk-check">${ICON.check}</span>
        <h2 class="bk-title">You’re booked</h2>
        <p class="bk-done-note">Thanks, ${esc(f.name.split(" ")[0] || "there")}. Add the call to your calendar so it doesn’t slip.</p>
      </div>
      <ul class="bk-summary">
        <li>${ICON.person}<span>${EVENT.title} with ${EVENT.org}</span></li>
        <li>${ICON.cal}<span>${span(state.time)}, ${fullDay(state.year, state.month, state.day)}</span></li>
        <li>${ICON.globe}<span>${esc(zoneLabel(state.tz))}</span></li>
        <li>${ICON.video}<span>Video call, ${EVENT.minutes} min</span></li>
      </ul>
      <button class="bk-primary" type="button" data-act="ics">Add to calendar</button>
      <p class="bk-note" role="status"></p>
      <button class="bk-secondary" type="button" data-act="home">Back to home</button>`;
  }

  function render(focusSel) {
    inner.innerHTML = { date: viewDate, time: viewTime, details: viewDetails, done: viewDone }[state.step]();
    inner.dataset.step = state.step;
    const el = focusSel && inner.querySelector(focusSel);
    if (el) el.focus({ preventScroll: true });
  }

  function go(step, focusSel) {
    state.step = step;
    state.error = "";
    render(focusSel);
    scroller.scrollTop = 0;
  }

  // ---------- the calendar file ----------
  // resolved early, so the save can run inside the viewer's click
  let downloads = null;
  if (window.claude && typeof window.claude.use === "function") {
    downloads = window.claude.use("downloads").catch(() => null);
  }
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
    if (window.claude && typeof window.claude.use === "function") {
      (downloads || window.claude.use("downloads"))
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

  // ---------- events ----------
  let onClose = () => {};

  inner.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    const act = b.dataset.act;
    if (act === "back") {
      if (state.step === "date") onClose();
      else if (state.step === "time") go("date", `[data-day="${state.day}"]`);
      else if (state.step === "details") go("time", ".bk-slot-next");
    } else if (act === "prev" || act === "next") {
      const dm = act === "prev" ? -1 : 1;
      const dt = new Date(state.year, state.month + dm, 1);
      state.year = dt.getFullYear();
      state.month = dt.getMonth();
      render(`[data-act="${act}"]`);
    } else if (b.dataset.day) {
      state.day = +b.dataset.day;
      state.time = null;
      go("time", ".bk-slot");
    } else if (b.dataset.time) {
      state.time = +b.dataset.time;
      render(".bk-slot-next");
    } else if (act === "confirm-time") {
      go("details", 'input[name="name"]');
    } else if (act === "ics") {
      downloadIcs();
    } else if (act === "home") {
      onClose();
    }
  });

  inner.addEventListener("change", (e) => {
    if (e.target.dataset.act === "tz") {
      state.tz = e.target.value;
      render('[data-act="tz"]');
    }
  });

  inner.addEventListener("input", (e) => {
    if (e.target.name in state.form) state.form[e.target.name] = e.target.value;
    // the error goes as soon as the visitor starts fixing it
    if (state.error) {
      state.error = "";
      const err = inner.querySelector(".bk-error");
      if (err) err.remove();
    }
  });

  inner.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = state.form;
    if (!f.name.trim()) state.error = "Please add your name.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) state.error = "Please add a valid work email.";
    else state.error = "";
    if (state.error) {
      render(!f.name.trim() ? 'input[name="name"]' : 'input[name="email"]');
      return;
    }
    go("done", '[data-act="ics"]');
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
