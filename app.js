const API="https://api.themoviedb.org/3", IMG="https://image.tmdb.org/t/p/w500";
const $=s=>document.querySelector(s);let token=localStorage.getItem("cineai_tmdb_token")||"",kind="movie",list="popular",page=1,watch=JSON.parse(localStorage.getItem("cineai_watchlist")||"[]"),results=[];
const grid=$("#grid"),status=$("#status");
function headers(){return {Authorization:"Bearer "+token,accept:"application/json"}}
function titleOf(x,k){return k==="tv"?(x.name||"Untitled"):(x.title||"Untitled")}
function yearOf(x,k){return ((k==="tv"?x.first_air_date:x.release_date)||"").slice(0,4)}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function updateCount(){$("#listCount").textContent=watch.length}
function empty(msg){grid.innerHTML=`<div class="empty"><h3>${esc(msg)}</h3><p>Try another search or check your API settings.</p></div>`}
async function request(path){const r=await fetch(API+path,{headers:headers()});if(!r.ok){let t=await r.text();throw Error(r.status===401?"That API token wasn't accepted. Check it in API settings.":`TMDB request failed (${r.status}).`)}return r.json()}
async function load(){
 if(!token){empty("Connect your TMDB API token to begin.");status.textContent="Add your free TMDB Read Access Token in API settings.";return}
 grid.innerHTML='<div class="empty"><div class="spinner"></div><p>Loading titles…</p></div>';
 try{
 let path;
 if(kind==="watchlist"){render(watch);return}
 if(list==="trending"||kind==="all")path=`/trending/${kind==="tv"?"tv":kind==="movie"?"movie":"all"}/week?language=en-US`;
 else if(list==="upcoming"&&kind==="movie")path="/movie/upcoming?region=US&language=en-US";
 else path=`/${kind}/${list}?language=en-US&region=US`;
 const data=await request(path);results=data.results||[];render(results);status.textContent=`Showing ${results.length} titles from The Movie Database.`;
 }catch(e){empty(e.message);status.textContent=e.message}
}
function render(items){grid.innerHTML="";if(!items.length){empty("Nothing to show yet.");return}
 items.forEach(x=>{const k=x.kind||x.media_type||kind;const name=titleOf(x,k),year=yearOf(x,k);let el=document.createElement("article");el.className="item";
 el.innerHTML=`<div class="cover">${x.poster_path?`<img loading="lazy" src="${IMG+x.poster_path}" alt="">`:`<div class="no-poster">${esc(name)}</div>`}</div><h3>${esc(name)}</h3><div class="meta">${esc(year||"Release date unknown")} · ${k==="tv"?"TV":"Movie"}</div>`;
 el.addEventListener("click",()=>detail(x,k));grid.appendChild(el)})}
async function detail(x,k){const id=x.id;$("#modal").classList.remove("hidden");$("#modalContent").innerHTML='<div class="spinner"></div>';
 try{let d=await request(`/${k}/${id}?language=en-US`);let providers={};try{providers=await request(`/${k}/${id}/watch/providers`)}catch{}
 const country=($("#region").value||"US"),p=providers.results?.[country]||{},available=[...(p.flatrate||[]),...(p.free||[]),...(p.ads||[]),...(p.rent||[]),...(p.buy||[])];let unique=[...new Map(available.map(a=>[a.provider_id,a])).values()];
 let saved=watch.some(w=>w.id===id&&w.kind===k);
 $("#modalContent").innerHTML=`<div class="detail">${d.poster_path?`<img src="${IMG+d.poster_path}">`:""}<div><p class="eyebrow">${k==="tv"?"TV SERIES":"MOVIE"} · ${esc(yearOf(d,k))}</p><h2>${esc(titleOf(d,k))}</h2><div class="meta">${esc((d.genres||[]).map(g=>g.name).join(" · "))} ${d.vote_average?`· ★ ${d.vote_average.toFixed(1)}/10`:""}</div><p>${esc(d.overview||"No description available.")}</p><h3>Where to watch in ${country}</h3><div class="providers">${unique.length?unique.map(a=>`<span class="provider">${esc(a.provider_name)}</span>`).join(""):"No provider data available for this title and region."}</div><p class="small">Provider data via TMDB and JustWatch. Availability may change. Check the provider's app for current access.</p><div class="button-row"><button class="primary" id="saveTitle">${saved?"Remove from My List":"Add to My List"}</button><a href="https://www.themoviedb.org/${k}/${id}" target="_blank" rel="noopener">More details on TMDB ↗</a></div></div></div>`;
 $("#saveTitle").onclick=()=>{if(saved)watch=watch.filter(w=>!(w.id===id&&w.kind===k));else watch.unshift({id,kind:k,title:titleOf(d,k),year:yearOf(d,k),poster_path:d.poster_path,overview:d.overview});localStorage.setItem("cineai_watchlist",JSON.stringify(watch));updateCount();detail(x,k);};
 }catch(e){$("#modalContent").textContent=e.message}}
$("#settingsBtn").onclick=()=>$("#settings").classList.remove("hidden");$("#closeSettings").onclick=()=>$("#settings").classList.add("hidden");$("#closeModal").onclick=()=>$("#modal").classList.add("hidden");
$("#apiToken").value=token;$("#defaultRegion").value=localStorage.getItem("cineai_region")||"US";$("#region").value=$("#defaultRegion").value;
$("#saveSettings").onclick=()=>{token=$("#apiToken").value.trim();localStorage.setItem("cineai_tmdb_token",token);localStorage.setItem("cineai_region",$("#defaultRegion").value);$("#region").value=$("#defaultRegion").value;$("#settings").classList.add("hidden");load()};
$("#region").onchange=()=>{localStorage.setItem("cineai_region",$("#region").value);load()};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(t=>t.classList.remove("active"));b.classList.add("active");kind=b.dataset.kind;list=kind==="all"?"trending":"popular";$("#sectionTitle").textContent=kind==="watchlist"?"My Watchlist":kind==="all"?"Trending now":kind==="tv"?"Popular TV shows":"Popular movies";$("#filters").style.display=kind==="watchlist"?"none":"flex";load()});
document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{document.querySelectorAll(".chip").forEach(c=>c.classList.remove("selected"));b.classList.add("selected");list=b.dataset.list;load()});
async function search(){let q=$("#searchInput").value.trim();if(!q)return;if(!token){$("#settings").classList.remove("hidden");return}grid.innerHTML='<div class="empty"><div class="spinner"></div><p>Searching…</p></div>';try{let d=await request(`/search/multi?query=${encodeURIComponent(q)}&include_adult=false&language=en-US&page=1`);results=(d.results||[]).filter(x=>["movie","tv"].includes(x.media_type));render(results);$("#sectionTitle").textContent=`Search: ${q}`;$("#filters").style.display="none"}catch(e){empty(e.message)}}
$("#searchBtn").onclick=search;$("#searchInput").addEventListener("keydown",e=>{if(e.key==="Enter")search()});$("#watchlistBtn").onclick=()=>{document.querySelector('[data-kind="watchlist"]').click()};updateCount();if(token)load();
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(()=>{}));
// Local creative drafting tools (demo generation; no external AI service).
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{
 const studio=b.dataset.kind==="studio";
 $("#studioPanel").classList.toggle("hidden",!studio);
 $("#sectionTitle").parentElement.parentElement.style.display=studio?"none":"flex";
 $("#filters").style.display=studio||kind==="watchlist"?"none":"flex";
 if(studio){grid.classList.add("hidden");$("#studioPanel").scrollIntoView({behavior:"smooth",block:"start"});}
 else {grid.classList.remove("hidden");}
}));
$("#generateIdea").onclick=()=>{
 const idea=$("#ideaInput").value.trim(),type=$("#ideaType").value,out=$("#ideaOutput");
 if(!idea){out.classList.remove("hidden");out.textContent="Add a starting idea first.";return}
 const heading={concept:"Movie concept",character:"Character profile",scene:"Scene outline",trailer:"Trailer script"}[type];
 let body="";
 if(type==="concept")body=`Title: ${idea.split(/[.!?]/)[0].slice(0,48)||"The Unknown"}\\n\\nPremise: ${idea}\\n\\nStory direction: The protagonist discovers that the mystery is connected to a choice they made long ago. As the stakes grow, they must decide what they are willing to risk to uncover the truth.\\n\\nTone: Cinematic, suspenseful, emotional.\\n\\nNext step: Define the main character, the central conflict, and the ending.`;
 if(type==="character")body=`Name: [Choose a name]\\nRole: Central character\\nBackground: Someone whose life is changed by this idea: ${idea}\\nStrength: Observant and determined.\\nFlaw: Hesitates when the consequences affect people they care about.\\nGoal: Discover what is really happening.\\nCharacter arc: Learns that courage means making difficult choices.`;
 if(type==="scene")body=`Scene 1 — The Setup\\nEstablish the world and introduce: ${idea}\\n\\nScene 2 — The Discovery\\nThe protagonist finds evidence that changes their understanding.\\n\\nScene 3 — The Complication\\nA new obstacle forces the characters to work together.\\n\\nScene 4 — The Turning Point\\nA revelation changes the plan.\\n\\nScene 5 — The Hook\\nEnd with a meaningful choice or unanswered question.`;
 if(type==="trailer")body=`[OPEN — quiet establishing shots]\\nNARRATOR: Every mystery begins somewhere…\\n\\n[BUILD — quick glimpses of the central conflict]\\nON SCREEN: ${idea}\\n\\n[PAUSE — one striking reveal]\\nCHARACTER: “We were never supposed to find this.”\\n\\n[FINAL BUILD — music rises]\\nTITLE CARD: [YOUR MOVIE TITLE]\\nCOMING SOON`;
 out.innerHTML=`<h3>${heading} — Draft</h3><pre>${esc(body)}</pre><p class="small">This is an offline starter draft, not output from a live AI model or video generator.</p><button id="copyDraft" class="ghost">Copy draft</button>`;out.classList.remove("hidden");
 $("#copyDraft").onclick=()=>navigator.clipboard?.writeText(body);
};
