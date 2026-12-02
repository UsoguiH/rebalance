/* Random sample families, for trying the tree at different sizes. */
window.SampleFamily = (() => {
  const MALE = ["محمد", "عبدالله", "عبدالرحمن", "فهد", "خالد", "سعد", "ناصر", "سلمان", "فيصل", "تركي", "سلطان", "بندر",
    "عبدالعزيز", "إبراهيم", "يوسف", "عمر", "علي", "حمد", "صالح", "سعود", "ماجد", "منصور", "نايف", "مشعل", "راشد",
    "حسن", "أحمد", "زياد", "مازن", "طلال", "نواف", "عادل", "وليد", "هشام", "عبدالملك", "عبدالمجيد", "مساعد", "ثامر",
    "بدر", "مالك", "أنس", "حمزة", "إياد", "ريان", "سامي", "جاسر", "عمار", "فارس", "مهند", "يزيد"];
  const FEMALE = ["نورة", "سارة", "هيا", "مها", "ريم", "لطيفة", "منيرة", "العنود", "الجوهرة", "حصة", "لمى", "شهد", "رهف", "جود"];

  function make(total, seed = 7) {
    let a = seed >>> 0;
    const R = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const pick = (arr) => arr[(R() * arr.length) | 0];
    const people = { p0: { name: "عبدالله", father: null, gender: "m" } };
    let n = 1;
    const queue = [["p0", 0]];
    // generations widen, then thin out — like a real family
    const kidsFor = (d) => [[5, 8], [3, 7], [2, 6], [1, 5], [0, 4], [0, 3], [0, 2]][Math.min(d, 6)];
    while (n < total && queue.length) {
      const [id, d] = queue.shift();
      const [lo, hi] = kidsFor(d);
      const k = lo + Math.floor(R() * (hi - lo + 1));
      for (let i = 0; i < k && n < total; i++) {
        const f = d > 0 && R() < 0.22;
        const cid = "p" + n++;
        people[cid] = { name: f ? pick(FEMALE) : pick(MALE), father: id, gender: f ? "f" : "m" };
        if (!f) queue.push([cid, d + 1]);
      }
      if (!queue.length && n < total) queue.push([id, d]);
    }
    return { title: "شجرة العائلة", rootId: "p0", ancestors: ["محمد", "سعد", "إبراهيم"], people, next: n };
  }
  return { make };
})();
