/* Site theme and installation options */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  /* ---- theme ---- */
  var KEY = "cd-theme";
  var sysDark = window.matchMedia("(prefers-color-scheme: dark)");
  var buttons = document.querySelectorAll("[data-theme-toggle]");
  var metas = document.querySelectorAll('meta[name="theme-color"]');
  var BG = { light: "#eceef0", dark: "#0e1012" };

  function current() {
    return root.getAttribute("data-theme") || (sysDark.matches ? "dark" : "light");
  }
  function sync() {
    var t = current();
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", t === "dark" ? "true" : "false"); });
    var forced = root.getAttribute("data-theme");
    metas.forEach(function (m) {
      /* Manual choice: both tags carry that theme's color. System: back to light/dark by media. */
      var isDarkTag = (m.getAttribute("media") || "").indexOf("dark") > -1;
      m.setAttribute("content", forced ? BG[forced] : (isDarkTag ? BG.dark : BG.light));
    });
  }
  function apply(next) {
    /* next equals the system theme -> drop the override and follow the system again. */
    var system = sysDark.matches ? "dark" : "light";
    try {
      if (next === system) { root.removeAttribute("data-theme"); localStorage.removeItem(KEY); }
      else { root.setAttribute("data-theme", next); localStorage.setItem(KEY, next); }
    } catch (e) {
      root.setAttribute("data-theme", next);
    }
    sync();
  }
  function toggle(btn) {
    var next = current() === "dark" ? "light" : "dark";
    if (reduce || !document.startViewTransition) { apply(next); return; }
    var r = btn.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("theme-vt");
    var vt = document.startViewTransition(function () { apply(next); });
    vt.ready.then(function () {
      root.animate(
        { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + end + "px at " + x + "px " + y + "px)"] },
        { duration: 650, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(function () {});
    vt.finished.finally(function () { root.classList.remove("theme-vt"); });
  }
  buttons.forEach(function (b) { b.addEventListener("click", function () { toggle(b); }); });
  /* Follow live system changes while there is no manual override. */
  (sysDark.addEventListener ? sysDark.addEventListener.bind(sysDark, "change") : sysDark.addListener.bind(sysDark))(sync);
  sync();

})();

(function(){
 const group=document.querySelector('[data-default]');
 if(!group)return;
 const tabs=Array.from(group.querySelectorAll('[data-tab]'));
 const nav=group.querySelector('.tabs');
 nav.setAttribute('role','tablist');
 const panel=t=>document.getElementById(t.dataset.tab);
 function select(id,focus){
   const chosen=tabs.find(t=>t.dataset.tab===id)||tabs.find(t=>t.dataset.tab===group.dataset.default);
   for(const t of tabs){
     const active=t===chosen;
     t.setAttribute('role','tab');
     t.setAttribute('aria-selected',String(active));
     t.setAttribute('aria-controls',t.dataset.tab);
     t.tabIndex=active?0:-1;
     const section=panel(t);
     section.setAttribute('role','tabpanel');
     section.setAttribute('aria-labelledby',t.id);
     section.tabIndex=0;
     section.hidden=!active;
   }
   if(focus)chosen.focus({preventScroll:true});
 }
 tabs.forEach((t,i)=>{
   t.addEventListener('click',e=>{e.preventDefault();select(t.dataset.tab,true)});
   t.addEventListener('keydown',e=>{
     const next={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
     if(next!==undefined){e.preventDefault();select(tabs[next].dataset.tab,true)}
   });
 });
 select(location.hash.slice(1),false);
 window.addEventListener('hashchange',()=>{if(tabs.some(t=>t.hash===location.hash))select(location.hash.slice(1),false)});
 const url=(window.CARDODGER_APPGALLERY_URL||'').trim();
 if(/^https:\/\/([a-z0-9-]+\.)*huawei\.com\//i.test(url)){
    const link=group.querySelector('[data-store]');
    link.href=url;
    link.removeAttribute('aria-disabled');
    group.querySelector('[data-pending]').hidden=true;
 }
 const file=group.querySelector('[data-apk]');
 function enableDownload(){
   file.href=file.dataset.src;
   file.removeAttribute('aria-disabled');
   group.querySelector('[data-unavailable]').hidden=true;
 }
 if(location.protocol==='file:'){
   if(file.hasAttribute('data-local-test'))enableDownload();
 }else{
   fetch(file.dataset.src,{method:'HEAD',cache:'no-store'}).then(r=>{
     if(r.ok&&!/text\/html/i.test(r.headers.get('content-type')||''))enableDownload();
   }).catch(()=>{});
 }
})();
