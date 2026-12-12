(() => {
  const bar = document.getElementById("refbar");
  const query = document.getElementById("refq");
  const topics = document.getElementById("ref-topics");
  const kinds = document.getElementById("ref-kinds");
  const order = document.getElementById("ref-order");
  const none = document.getElementById("refnone");
  const header = document.querySelector(".gh");
  const labels = {check:"자가점검",ready:"바로 쓰기",practical:"실무 도구",pdf:"PDF 내려받기",xlsx:"엑셀",article:"해설"};
  const topicLabels = [["c0","조직·선임"],["c1","위험성평가"],["c2","교육"],["c3","작업·현장"],["c4","화학물질"],["c5","설비·도급"],["c6","법규·재해"]];
  const normalize = text => text.toLowerCase().replace(/\s+/g,"");
  const groups = new Map();
  const sections = [...document.querySelectorAll("main .sec, main .grp")];
  const toolTopics = new Map([...document.querySelectorAll("#g-tools [data-kind]")].map(a=>[a.getAttribute("href"),a]));
  let topic = "", kind = "";
  const items = [...document.querySelectorAll("main a.card, main a.row")].map((a, i) => {
    const node = a.closest(".ref-bundle") || a;
    const group = node.parentElement;
    const section = a.closest(".sec, .grp");
    const f = a.querySelector(".f");
    const tool = toolTopics.get(a.getAttribute("href"));
    const format = a.dataset.kind || tool?.dataset.kind || (f?.textContent.trim()==="PDF" ? "pdf" : "article");
    const subjects = (a.dataset.topic || (section?.classList.contains("sec") ? section.id : "c6")).split(" ");
    const heading = a.querySelector("h3,b");
    const action = a.querySelector(".go,.more");
    if (action && node === a) {
      const pdfPage = format==="pdf" && a.hash.startsWith("#page=");
      action.textContent = pdfPage ? "해당 쪽 열기 →" : format==="pdf" || format==="xlsx" ? "내려받기 ⬇" : format==="article" ? "읽기 →" : "시작하기 →";
    }
    if (!a.querySelector(".role-badge")) {
      const badge = f || document.createElement("span");
      badge.classList.add("role-badge","role-"+format);
      badge.textContent = labels[format];
      if (!f) a.prepend(badge);
    }
    const item = {node,i,section,subjects,format,title:heading?.textContent.trim() || a.textContent.trim(),text:normalize(node.textContent)};
    if (!groups.has(group)) groups.set(group,[]);
    groups.get(group).push(item);
    return item;
  });
  function updateOffsets(){
    document.documentElement.style.setProperty("--hdr",(header?.offsetHeight||0)+"px");
    document.documentElement.style.setProperty("--bar",bar.offsetHeight+"px");
  }
  function chips(target, entries, dimension){
    const buttons = [...target.children];
    const state = dimension==="topic" ? topic : kind;
    entries.forEach(([id,label], index) => {
      const button = buttons[index] || document.createElement("button");
      const count = items.filter(item => (!normalize(query.value)||item.text.includes(normalize(query.value))) &&
        (dimension==="topic" ? (!kind||item.format===kind) && (!id||item.subjects.includes(id)) :
          (!topic||item.subjects.includes(topic)) && (!id||item.format===id))).length;
      button.type="button";
      button.textContent=label+" ("+count+")";
      button.setAttribute("aria-pressed", String(id===state));
      if (!buttons[index]) {
        button.addEventListener("click",()=>{if(dimension==="topic") topic=id;else kind=id;draw()});
        target.append(button);
      }
    });
  }
  function draw(){
    const term=normalize(query.value), active=Boolean(term||topic||kind);
    for (const item of items) item.node.hidden=!( (!term||item.text.includes(term)) && (!topic||item.subjects.includes(topic)) && (!kind||item.format===kind) );
    for (const [group, entries] of groups) {
      const ordered=order.value==="name" ? entries.slice().sort((a,b)=>a.title.localeCompare(b.title,"ko")||a.i-b.i) : entries;
      group.append(...ordered.map(item=>item.node));
    }
    for (const section of sections) {
      if (section.id==="g-map") {
        section.hidden=active&&!items.some(x=>!x.node.hidden&&section.contains(x.node));
        section.querySelector(".map2").hidden=active;
        continue;
      }
      section.hidden=active&&!items.some(x=>x.section===section&&!x.node.hidden);
    }
    document.querySelectorAll("main .need").forEach(el=>{el.hidden=active});
    none.hidden=!active||items.some(item=>!item.node.hidden);
    chips(topics,[["","전체 주제"],...topicLabels],"topic");
    chips(kinds,[["","전체 형식"],...Object.entries(labels)],"kind");
    updateOffsets();
  }
  query.addEventListener("input",draw);
  order.addEventListener("change",draw);
  document.addEventListener("click",event=>{
    const nav=event.target.closest("#refbar nav a[href^='#'],.toc a[href^='#']");
    if(nav&&(query.value||topic||kind)){query.value="";topic="";kind="";draw()}
  },true);
  addEventListener("resize",updateOffsets);
  draw();
})();
