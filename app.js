const $=id=>document.getElementById(id);
const movies=[
["The Martian","2015","Movie","Adventure, Sci-Fi","A stranded astronaut uses science, patience, and ingenuity to survive on Mars until help can reach him.",8.0,"♨","#a44b35","#241d48"],
["Spider-Man: Into the Spider-Verse","2018","Movie","Animation, Action, Adventure","A teenager discovers that heroism can come from unexpected places when alternate worlds collide.",8.4,"✦","#e34d54","#29205a"],
["How to Train Your Dragon","2010","Movie","Animation, Adventure","An unlikely friendship changes how a young Viking sees dragons and his entire community.",8.1,"♜","#347b9c","#192a4e"],
["Interstellar","2014","Movie","Sci-Fi, Drama, Adventure","A team travels beyond familiar space in search of a future for humanity.",8.7,"◉","#263c70","#17152f"],
["The Princess Bride","1987","Movie","Adventure, Comedy, Fantasy","A story of daring escapes, clever companions, and a wonderfully unusual quest.",8.0,"⚔","#a15d76","#382044"],
["Paddington 2","2017","Movie","Comedy, Adventure","A polite bear brings warmth and unexpected chaos to a neighborhood.",7.8,"♧","#d08a43","#4a3550"],
["The Iron Giant","1999","Movie","Animation, Sci-Fi, Drama","A boy befriends a mysterious giant robot and helps him discover who he wants to be.",8.1,"◇","#568c9b","#26354c"],
["National Treasure","2004","Movie","Adventure, Mystery","A historian follows a trail of clues hidden in American history.",6.9,"⌖","#a77b45","#34304e"],
["The Incredibles","2004","Movie","Animation, Action, Comedy","A family of superheroes tries to balance ordinary life with extraordinary responsibilities.",8.0,"⬟","#b84d37","#29204c"],
["Jurassic Park","1993","Movie","Adventure, Sci-Fi","A theme park built around prehistoric creatures becomes a test of human judgment.",8.2,"◉","#477b49","#1c2930"],
["Arrival","2016","Movie","Sci-Fi, Drama, Mystery","A linguist works to understand visitors from beyond Earth and the importance of communication.",7.9,"☁","#6a7590","#28253d"],
["The Lego Movie","2014","Movie","Animation, Comedy, Adventure","An ordinary construction worker discovers that creativity can change everything.",7.7,"▦","#d19a3d","#59375b"],
["Avatar: The Way of Water","2022","Movie","Sci-Fi, Adventure","A family faces new challenges while exploring the oceans of an extraordinary world.",7.5,"≈","#267e9b","#17254e"],
["Knives Out","2019","Movie","Mystery, Comedy, Drama","A detective investigates a tangled family mystery where everyone has a secret.",7.9,"✧","#987b58","#33243d"],
["The Wild Robot","2024","Movie","Animation, Adventure, Sci-Fi","A robot learns to care for the animals and environment of a remote island.",8.2,"❀","#6a9b83","#273e58"],
["The Lord of the Rings: The Fellowship of the Ring","2001","Movie","Fantasy, Adventure","A small group begins a dangerous journey to protect the world from a growing darkness.",8.9,"✧","#68865a","#2d2b4c"],
["Stranger Things","2016","TV Show","Sci-Fi, Drama, Mystery","Friends in a small town uncover strange events and a mystery beyond their understanding.",8.6,"⚡","#8d3b54","#1b1a36"],
["The Mandalorian","2019","TV Show","Sci-Fi, Adventure","A lone bounty hunter travels through a distant galaxy while protecting a mysterious child.",8.6,"◈","#b47b48","#202943"],
["Planet Earth","2006","TV Show","Documentary, Nature","A sweeping look at the wildlife, landscapes, and ecosystems of our planet.",9.4,"🌎","#438c70","#1b3542"],
["Avatar: The Last Airbender","2005","TV Show","Animation, Adventure, Fantasy","A young hero learns to master the elements and bring balance to a divided world.",9.3,"≈","#4b8f9b","#29264e"],
["The Good Place","2016","TV Show","Comedy, Fantasy","Four very different people try to understand what it means to be good.",8.2,"☀","#8d71b1","#3c3157"],
["Sherlock","2010","TV Show","Drama, Mystery, Crime","A brilliant detective and his friend solve unusual mysteries in modern London.",9.1,"⌕","#55708b","#20243e"]
].map((a,i)=>({id:i,title:a[0],year:a[1],type:a[2],genres:a[3],desc:a[4],rating:a[5],symbol:a[6],c1:a[7],c2:a[8]}));
let tab="movies",filter="All",current=null,scene=0,timer=null;
let watch=JSON.parse(localStorage.getItem("cineai_watch")||"[]");
let stories=JSON.parse(localStorage.getItem("cineai_stories")||"[]");
function save(){localStorage.setItem("cineai_watch",JSON.stringify(watch));localStorage.setItem("cineai_stories",JSON.stringify(stories))}
function showTab(t){tab=t;document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===t));$("catalogView").classList.toggle("hidden",t==="studio");$("studioView").classList.toggle("hidden",t!=="studio");if(t!=="studio")render()}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
document.querySelectorAll(".filter").forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()});
$("search").oninput=render;$("sort").onchange=render;$("clearSearch").onclick=()=>{$("search").value="";render()};
function render(){
 let q=$("search").value.toLowerCase();
 let list=movies.filter(m=>(tab==="shows"?m.type==="TV Show":tab==="movies"?m.type==="Movie":true)&& (tab==="watchlist"?watch.includes(m.id):true) && (filter==="All"||m.genres.toLowerCase().includes(filter.toLowerCase())) && (!q||[m.title,m.desc,m.genres,m.year].join(" ").toLowerCase().includes(q)));
 if($("sort").value==="az")list.sort((a,b)=>a.title.localeCompare(b.title));if($("sort").value==="rating")list.sort((a,b)=>b.rating-a.rating);
 $("catalogTitle").textContent=tab==="shows"?"TV Shows":tab==="watchlist"?"My Watchlist":tab==="trending"?"Discover":"Popular Movies";
 $("resultCount").textContent=`${list.length} titles in this built-in collection`;
 $("catalog").innerHTML=list.length?list.map(m=>`<article class="movie"><div class="poster" style="--c1:${m.c1};--c2:${m.c2}"><span class="symbol">${m.symbol}</span><strong>${m.title}</strong></div><div class="movieinfo"><h3>${m.title}</h3><div class="meta">${m.year} · ${m.type}</div><p>${m.desc}</p><div class="rating">★ ${m.rating.toFixed(1)} / 10 · ${m.genres}</div><div class="moviebuttons"><button onclick="details(${m.id})">Details</button><button class="save ${watch.includes(m.id)?"saved":""}" onclick="toggleSave(${m.id})">${watch.includes(m.id)?"✓ Saved":"+ Watchlist"}</button></div></div></article>`).join(""):`<p>No matches found. Try another search or filter.</p>`;
}
window.toggleSave=id=>{watch=watch.includes(id)?watch.filter(x=>x!==id):[...watch,id];save();render()};
window.details=id=>{let m=movies.find(x=>x.id===id);$("detailContent").innerHTML=`<div class="poster" style="height:190px;--c1:${m.c1};--c2:${m.c2}"><span class="symbol">${m.symbol}</span><strong>${m.title}</strong></div><h2>${m.title}</h2><div class="modalmeta">${m.year} · ${m.type} · ${m.genres} · ★ ${m.rating.toFixed(1)}/10</div><p>${m.desc}</p><p class="modalmeta">This is a sample catalog entry. CineAI does not host or stream this title. Check a licensed streaming service for availability.</p><button class="primary" onclick="toggleSave(${m.id});$('detailModal').classList.add('hidden')">${watch.includes(id)?"Remove from":"Add to"} Watchlist</button>`;$("detailModal").classList.remove("hidden")};
$("closeModal").onclick=()=>$("detailModal").classList.add("hidden");$("detailModal").onclick=e=>{if(e.target.id==="detailModal")$("detailModal").classList.add("hidden")};
const palettes=[["#213f61","#9b527a","✦"],["#4b633f","#243c5a","❖"],["#563d79","#a15c49","☾"],["#22616b","#25284f","◇"],["#78503b","#34284e","✧"],["#315b71","#4b3971","☼"],["#6b3e54","#263a59","⬡"],["#42634f","#272d4d","✺"]];
function makeScenes(title,idea,genre,n){
 const beats=["The world is introduced, and something unusual catches the hero's attention.","A discovery raises questions that nobody can easily answer.","The hero faces a difficult choice and decides to keep going.","A surprising clue changes what the hero thought was true.","The biggest challenge arrives, testing courage and imagination.","The pieces come together, leaving the world changed."];
 return Array.from({length:n},(_,i)=>({title:["A Strange Beginning","The Discovery","A Difficult Choice","The Hidden Clue","The Turning Point","A New Horizon","The Unexpected Ally","The Final Chapter"][i],text:`${beats[i%beats.length]} ${idea} The story of ${title} moves forward through ${genre.toLowerCase()}, curiosity, and determination.`,caption:[`Somewhere, a story begins…`,`Nothing is quite what it seems.`,`A choice will change everything.`,`The truth is closer than expected.`,`Everything leads to this moment.`,`And so, a new chapter begins.`][i%6],palette:palettes[i%palettes.length]}));
}
function create(){let title=$("movieTitle").value.trim()||"Untitled CineAI Original",idea=$("movieIdea").value.trim();if(!idea){$("movieIdea").focus();$("movieIdea").placeholder="Add a short idea first so CineAI can build your story.";return}current={title,idea,genre:$("genre").value,scenes:makeScenes(title,idea,$("genre").value,+$("length").value)};scene=0;$("outputTitle").textContent=title;$("movieOutput").classList.remove("hidden");renderScene();$("movieOutput").scrollIntoView({behavior:"smooth",block:"start"})}
$("createMovie").onclick=create;
function renderScene(){if(!current)return;let s=current.scenes[scene];$("sceneVisual").style.background=`linear-gradient(135deg,${s.palette[0]},#171327 55%,${s.palette[1]})`;$("sceneVisual").querySelector(".scene-symbol").textContent=s.palette[2];$("sceneCaption").textContent=s.caption;$("sceneCount").textContent=`Scene ${scene+1} of ${current.scenes.length}`;$("sceneTitle").textContent=s.title;$("sceneText").textContent=s.text;$("progressFill").style.width=`${(scene+1)/current.scenes.length*100}%`}
function stop(){if(timer)clearInterval(timer);timer=null;$("playMovie").textContent="▶ Play"}
function next(){if(scene<current.scenes.length-1){scene++;renderScene()}else stop()}
$("nextScene").onclick=()=>{stop();next()};$("prevScene").onclick=()=>{stop();scene=Math.max(0,scene-1);renderScene()};$("playMovie").onclick=()=>{if(timer){stop();return}$("playMovie").textContent="Ⅱ Pause";timer=setInterval(()=>{if(scene<current.scenes.length-1)next();else{stop();scene=0;renderScene()}},5000)};
$("restartMovie").onclick=()=>{stop();scene=0;renderScene()};$("editMovie").onclick=()=>{$("movieOutput").classList.add("hidden");stop()};
$("saveMovie").onclick=()=>{if(current){stories.unshift(current);stories=stories.slice(0,12);save();renderStories();$("saveMovie").textContent="✓ Saved";setTimeout(()=>$("saveMovie").textContent="Save to My Stories",1200)}};
function renderStories(){$("savedStories").innerHTML=stories.length?stories.map((s,i)=>`<div class="storyitem"><span><b>${s.title}</b><br><small>${s.genre} · ${s.scenes.length} scenes</small></span><button class="secondary" onclick="loadStory(${i})">Open</button></div>`).join(""):"No saved stories yet."}
window.loadStory=i=>{current=stories[i];scene=0;$("outputTitle").textContent=current.title;$("movieOutput").classList.remove("hidden");renderScene();$("movieOutput").scrollIntoView({behavior:"smooth"})};
$("themeBtn").onclick=()=>document.body.classList.toggle("light");
render();renderStories();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(()=>{}));
