/* 해설집 공용: 용어 풀이 상자, 내 역할 보기, 글자 크게, 점검표 저장·인쇄. 서버로 보내는 것은 없다. */
(() => {
  /* 블로그 글 주소: assets/data/blog-links.json 한 파일만 고치면 모든 해설에 반영된다 */
  const boxes = [...document.querySelectorAll("[data-blog]")], marks = [...document.querySelectorAll("[data-blog-n]")];
  if (boxes.length || marks.length) fetch(new URL("../data/blog-links.json", document.currentScript.src)).then(r => r.ok ? r.json() : []).then(list => {
    const of = s => list.filter(x => x.ch.includes(s) && (x.u || x.wait));
    boxes.forEach(b => {
      const ul = b.querySelector("ul");
      of(b.dataset.blog).forEach(x => {
        const li = document.createElement("li"), a = document.createElement(x.u ? "a" : "span"), k = document.createElement("span"), t = document.createElement("b");
        k.className = "k"; k.textContent = x.u ? "블로그" : "발행 전"; t.textContent = x.t;
        if (x.u) { a.href = x.u; a.target = "_blank"; a.rel = "noopener"; }
        a.append(k, t); li.append(a); ul.append(li);
      });
      b.hidden = !ul.children.length;
    });
    marks.forEach(m => { const n = of(m.dataset.blogN).length; m.hidden = !n; m.textContent = `블로그 글 ${n}편`; });
  }).catch(() => { /* 블로그 상자 없이도 읽을 수 있다 */ });

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const box = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* 저장이 막힌 브라우저 */ } }
  };
  const root = document.documentElement;

  /* 글자 크게 */
  const big = $("[data-big]");
  const setBig = on => {
    root.classList.toggle("gd-large", on);
    if (big) { big.setAttribute("aria-pressed", on); big.textContent = on ? "글자 원래대로" : "글자 크게"; }
  };
  setBig(box.get("gd-big") === "1");
  if (big) big.addEventListener("click", () => {
    const on = !root.classList.contains("gd-large");
    setBig(on);
    box.set("gd-big", on ? "1" : null);
  });

  /* 용어 풀이 상자: 링크를 누르면 페이지를 떠나지 않고 뜻을 보여 준다 */
  const data = $("#gd-terms");
  const words = data ? JSON.parse(data.textContent) : {};
  const pop = $("#gd-pop");
  let from = null;
  const close = back => {
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    if (back && from) from.focus();
  };
  if (pop) {
    $$(".gd-t[data-t]").forEach(a => a.addEventListener("click", e => {
      const w = words[a.dataset.t];
      if (!w || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      from = a;
      $("h2", pop).textContent = w[0];
      $("p", pop).textContent = w[1];
      $("a", pop).href = a.href;
      pop.hidden = false;
      $(".x", pop).focus({ preventScroll: true });
    }));
    $(".x", pop).addEventListener("click", () => close(true));
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(true); });
    document.addEventListener("click", e => { if (!e.target.closest("#gd-pop,.gd-t")) close(false); });
  }

  /* 내 역할 고르기: 고른 역할의 할 일을 맨 위에 보여 주고, 다음 글에서도 기억한다 */
  const my = $("#gd-my");
  const who = $$("[data-who]");
  const pick = (w, save) => {
    who.forEach(b => b.setAttribute("aria-pressed", b.dataset.who === w));
    $$(".gd-role").forEach(r => r.classList.toggle("me", r.dataset.role === w));
    const src = $$(".gd-role").find(r => r.dataset.role === w);
    if (my) {
      my.replaceChildren();
      my.hidden = !src;
      if (src) my.append($("ul", src).cloneNode(true));
    }
    if (save) box.set("gd-who", w || null);
  };
  if (who.length) {
    pick(box.get("gd-who"), false);
    who.forEach(b => b.addEventListener("click", () => pick(b.getAttribute("aria-pressed") === "true" ? "" : b.dataset.who, true)));
  }

  /* 점검표: 오늘 표시한 것을 이 기기에만 기억한다 */
  $$("[data-check]").forEach(sec => {
    const key = "gd-c-" + sec.dataset.check + "-" + new Date().toLocaleDateString("sv");
    const list = $$("input[type=checkbox]", sec);
    const n = $(".n", sec);
    const saved = (box.get(key) || "").split("");
    const show = () => { if (n) n.textContent = list.filter(i => i.checked).length + " / " + list.length; };
    list.forEach((i, x) => {
      i.checked = saved[x] === "1";
      i.addEventListener("change", () => {
        box.set(key, list.map(j => (j.checked ? "1" : "0")).join(""));
        show();
      });
    });
    show();
    const c = $("[data-clear]", sec);
    if (c) c.addEventListener("click", () => {
      list.forEach(i => { i.checked = false; });
      box.set(key, null);
      show();
    });
  });
  $$("[data-print]").forEach(b => b.addEventListener("click", () => {
    root.classList.add("gd-only");
    window.print();
    setTimeout(() => root.classList.remove("gd-only"), 400);
  }));

  /* 첫 화면: 법의 말과 현장의 말 바꿔 보기 */
  const say = $(".gd-say");
  const tabs = $$("[data-say]");
  if (say && tabs.length) {
    const sets = JSON.parse($("#gd-says").textContent);
    tabs.forEach(b => b.addEventListener("click", () => {
      const s = sets[+b.dataset.say];
      tabs.forEach(t => t.setAttribute("aria-pressed", t === b));
      $("blockquote", say).textContent = s.law;
      const ref = $(".law .src", say);
      ref.textContent = s.ref;
      ref.href = s.url;
      $(".site p", say).textContent = s.site;
      const go = $(".site .src", say);
      go.textContent = s.more;
      go.href = s.go;
    }));
  }
})();
