/* 용어집 찾기: 낱말, 초성(ㅇㅊㅅㄱ), 다른 이름(로토, 하이바)으로 찾고 역할과 묶음으로 거른다. */
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const q = $("#gq"), count = $("#gn"), none = $("#gz"), group = $("#gg"), chips = $$("[data-w]");
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const flat = s => s.toLowerCase().replace(/[\s·()\-,.]/g, "");
  const first = c => {
    const n = c.charCodeAt(0) - 0xAC00;
    return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c;
  };
  const cho = s => [...s].map(first).join("");
  const items = $$(".gd-term").map(el => {
    const names = [el.querySelector("h3").textContent, ...el.dataset.k.split("|")].filter(Boolean).map(flat);
    return { el, names, cho: names.map(cho), body: flat(el.textContent), w: el.dataset.r, g: el.closest(".gd-g").id };
  });
  let role = "";

  const run = () => {
    const v = flat(q.value);
    const only = v && [...v].every(c => CHO.includes(c));
    let n = 0;
    const named = i => (only ? i.cho : i.names).some(x => x.includes(v));
    const inside = i => i.names.some(x => x.length > 1 && v.includes(x));
    const loose = !only && v.length > 2 && !items.some(i => named(i) || i.body.includes(v));
    items.forEach(i => {
      const byName = loose ? inside(i) : named(i);
      const hit = !v || byName || (!only && v.length > 1 && i.body.includes(v));
      const ok = hit && (!role || i.w.includes(role)) && (!group.value || i.g === group.value);
      i.el.hidden = !ok;
      i.el.classList.toggle("late", Boolean(v) && ok && !byName);
      if (ok) n += 1;
    });
    $$(".gd-g").forEach(g => { g.hidden = !g.querySelector(".gd-term:not([hidden])"); });
    count.textContent = v || role || group.value ? n + "개 찾았습니다" : "모두 " + n + "개";
    none.hidden = n > 0;
  };
  const press = w => chips.forEach(c => c.setAttribute("aria-pressed", c.dataset.w === w));
  const reset = () => { q.value = ""; role = ""; group.value = ""; press(""); };

  chips.forEach(c => c.addEventListener("click", () => { role = c.dataset.w; press(role); run(); }));
  q.addEventListener("input", run);
  group.addEventListener("change", run);
  $("#gf").addEventListener("submit", e => { e.preventDefault(); run(); });

  const go = () => {
    const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    if (el.classList.contains("gd-term") && el.hidden) { reset(); run(); }
    requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
  };
  const p = new URLSearchParams(location.search);
  if (p.get("q")) q.value = p.get("q");
  if (p.get("w")) { role = p.get("w"); press(role); }
  run();
  addEventListener("hashchange", go);
  go();
})();
