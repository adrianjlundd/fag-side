(() => {
  "use strict";
  const nb = window.visdatLanguage === "nb";
  const t = (no, en) => nb ? no : en;
  const params = new URLSearchParams(location.search);
  const page = document.body.dataset.page;
  const chapters = [...window.CG, ...window.IP];
  const prefix = "visdat.retry.";
  const path = new URL(".", location.href).pathname;
  const buttons = [];
  const listTitle = t("Markerte oppgaver", "Marked exercises");
  const groupNames = {
    exam:t("Tidligere eksamensoppgaver","Past exam questions"),
    variant:t("Egne treningsoppgaver","Practice exercises"),
    mock:t("Prøveeksamener","Mock exams"),
    chapter:t("Kapitteløvinger","Chapter exercises")
  };
  const kinds = {
    basic:t("Grunnøving","Basic exercise"),
    applied:t("Anvendelse","Application"),
    worked:t("Kontrollspørsmål","Reasoning check")
  };
  function element(tag, text) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
  }
  function link(file, query={}, hash="") {
    const url = new URL(file,location.href);
    for (const [k,v] of Object.entries(query)) url.searchParams.set(k,v);
    if (params.has("lang")) url.searchParams.set("lang",window.visdatLanguage);
    url.hash = hash;
    return url.href;
  }
  function read() {
    const groups = new Map();
    try {
      for (const cookie of document.cookie.split(/;\s*/)) {
        if (!cookie.startsWith(prefix)) continue;
        const [group, value] = cookie.slice(prefix.length).split("=");
        if (value) groups.set(group,new Set(value.split(".")));
      }
    } catch {}
    return groups;
  }
  const nav = element("a", listTitle);
  nav.href = link("merket.html");
  if (page === "marked") nav.setAttribute("aria-current","page");
  document.querySelector(".mast nav").append(nav);
  function refresh() {
    const groups = read();
    let count = 0;
    groups.forEach(ids => { count += ids.size; });
    nav.textContent = count ? listTitle+" ("+count+")" : listTitle;
    for (const {button,group,id} of buttons) {
      const active = Boolean(groups.get(group)?.has(id));
      button.setAttribute("aria-pressed",String(active));
      button.textContent = active ? t("✓ Markert for ny øving","✓ Marked for retry") : t("Øv igjen","Practise again");
    }
  }
  function setMark(group,id,active) {
    const ids = read().get(group) || new Set();
    if (active) ids.add(id); else ids.delete(id);
    try {
      document.cookie = prefix+group+"="+[...ids].join(".")+"; Path="+path+
        "; Max-Age="+(ids.size ? 31536000 : 0)+"; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"");
    } catch {}
    refresh();
    if (Boolean(read().get(group)?.has(id)) !== active) {
      const status = element("p",t("Kunne ikke lagre. Tillat informasjonskapsler for denne siden.","Could not save. Allow cookies for this site."));
      status.setAttribute("role","alert");
      document.activeElement?.after(status);
      return false;
    }
    return true;
  }
  function attach(host,group,id) {
    if (!host) return;
    const button = element("button");
    button.type = "button";
    button.className = "retry-button";
    button.onclick = () => setMark(group,id,!read().get(group)?.has(id));
    buttons.push({button,group,id});
    host.append(button);
  }
  if (page === "practice") {
    const id = document.getElementById("pick")?.value;
    if (id) {
      const chapter = id.startsWith("trening-");
      const group = chapter ? "c-"+id.slice(8) : params.get("modus")==="varianter" ? "variant" : "exam";
      attach(document.querySelector(".practice-card"),group,chapter ? "prov" : id);
    }
  }
  if (page === "mock") {
    const group = params.get("sett")==="2" ? "paper2" : "paper1";
    document.querySelectorAll(".mock-card").forEach(card => attach(card,group,card.id));
  }
  if (page === "chapter") {
    const slug = params.get("k") || chapters[0].slug;
    const group = "c-"+slug;
    attach(document.getElementById("prov"),group,"prov");
    const chapter = chapters.find(ch=>ch.slug===slug);
    for (const section of chapter?.sections || []) {
      const root = document.getElementById(section.id);
      for (const [kind,selector] of [["basic",".sjekk"],["applied",".exercise"],["worked",".worked-example"]]) {
        root?.querySelectorAll(selector).forEach((host,i)=>{
          const id = section.id+"~"+kind+(i ? i+1 : "");
          host.id = id;
          // Keep the control outside the basic exercise's closed disclosure.
          if (host.tagName==="DETAILS") {
            const controls = element("div");
            host.after(controls);
            attach(controls,group,id);
          } else attach(host,group,id);
        });
      }
    }
  }
  let rows = [];
  function drawList() {
    const view = document.querySelector("#sideinnhold");
    const heading = element("h1",listTitle);
    const intro = element("p",t("Markeringene lagres i informasjonskapsler i denne nettleseren i opptil ett år.","Marks are stored in cookies in this browser for up to one year."));
    view.replaceChildren(heading,intro);
    const lists = new Map();
    function add(type,group,id,title,href) {
      if (!lists.has(type)) {
        const list = element("ul");
        list.className = "retry-list";
        view.append(element("h2",groupNames[type]),list);
        lists.set(type,list);
      }
      const item = element("li"), a = element("a",title), remove = element("button",t("Fjern","Remove"));
      a.href = href;
      remove.type = "button";
      remove.setAttribute("aria-label",remove.textContent+" · "+title);
      remove.onclick = () => {
        const next = item.nextElementSibling?.querySelector("a")?.href;
        if (!setMark(group,id,false)) return;
        drawList();
        const links = [...view.querySelectorAll("li a")];
        (links.find(el=>el.href===next)||links[0]||nav).focus();
      };
      item.append(a,remove);
      lists.get(type).append(item);
    }
    const groups = read();
    for (const q of rows) {
      if (groups.get("exam")?.has(q.id)) add("exam","exam",q.id,q.id+" · "+q.tema,link("eksamen.html",{aar:q.aar,id:q.id}));
      if (groups.get("variant")?.has(q.id)) add("variant","variant",q.id,q.tema,link("eksamen.html",{modus:"varianter",id:q.id}));
    }
    for (const paper of [1,2]) {
      const group = "paper"+paper;
      for (const id of groups.get(group)||[]) {
        if (!/^q([1-9]|1[0-2])$/.test(id)) continue;
        add("mock",group,id,t("Sett ","Paper ")+paper+t(" · Oppgave "," · Question ")+id.slice(1),link("proveeksamen.html",{sett:paper},id));
      }
    }
    for (const ch of chapters) {
      const group = "c-"+ch.slug;
      for (const id of groups.get(group)||[]) {
        const [sectionId,kind] = id.split("~");
        const section = ch.sections.find(s=>s.id===sectionId);
        if (!section && id!=="prov") continue;
        const title = id==="prov" ? t("Prøv selv","Try it yourself") : section.title+" · "+(kinds[kind?.replace(/\d+$/,"")]||"")+(kind?.match(/\d+$/)?.[0]||"");
        add("chapter",group,id,ch.title+" · "+title,link("tema.html",{k:ch.slug},id));
      }
    }
    if (!lists.size) view.append(element("p",t("Ingen markerte oppgaver ennå. Velg «Øv igjen» ved en oppgave du vil prøve på nytt.","No marked exercises yet. Select “Practise again” beside a question you want to revisit.")));
  }
  async function start() {
    if (page==="marked") {
      const response = await fetch(nb?"kilder/eksamen.json":"kilder/eksamen.en.json");
      if (!response.ok) throw Error("HTTP "+response.status);
      rows = await response.json();
      drawList();
    }
    refresh();
    const sync = () => {refresh(); if(page==="marked") drawList();};
    window.addEventListener("pageshow",e=>{if(e.persisted) sync();});
    document.addEventListener("visibilitychange",()=>{if(!document.hidden) sync();});
  }
  window.visdatMarksReady = start();
})();
