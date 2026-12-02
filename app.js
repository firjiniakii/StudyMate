const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "studymate_v1";
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const dateFromISO = (value) => { const [y,m,d] = value.split("-").map(Number); return new Date(y,m-1,d); };
const formatDate = (value, options={day:"numeric",month:"short",year:"numeric"}) => value ? dateFromISO(value).toLocaleDateString(undefined,options) : "No date";
const uid = () => "t_" + Date.now().toString(36) + Math.random().toString(36).slice(2,7);

const starter = [
  {id:"demo1",title:"Read chapter 3 — Introduction to UX",subject:"User Experience",date:todayISO(),priority:"medium",duration:"1 hour",description:"Review the main UX principles and take short notes.",done:false},
  {id:"demo2",title:"Prepare presentation outline",subject:"Communication Skills",date:addDays(todayISO(),1),priority:"high",duration:"2 hours",description:"Create the main sections and collect reference material.",done:false},
  {id:"demo3",title:"Revise database concepts",subject:"Database Systems",date:addDays(todayISO(),3),priority:"low",duration:"30 min",description:"Revise normalization and basic SQL queries.",done:false}
];
function addDays(iso,n){const d=dateFromISO(iso);d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function loadState(){
  try{const raw=localStorage.getItem(STORAGE_KEY);if(raw){const parsed=JSON.parse(raw);return {tasks:Array.isArray(parsed.tasks)?parsed.tasks:[],profile:parsed.profile||{name:"Student",email:""},dark:!!parsed.dark};}}
  catch(e){console.warn("Could not read saved StudyMate data",e);}
  return {tasks:starter.map(x=>({...x})),profile:{name:"Student",email:""},dark:false};
}
let state=loadState();
let currentView="dashboard";
let calendarCursor=new Date();
let selectedDate=todayISO();
let toastTimer;
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function icon(name){return `<i data-lucide="${name}"></i>`;}
function refreshIcons(){if(window.lucide)lucide.createIcons();}
function notify(message){$("toastMessage").textContent=message;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2300);}
function setTheme(dark){state.dark=dark;document.body.classList.toggle("dark",dark);$("themeToggle").innerHTML=icon(dark?"sun":"moon");$("settingsTheme").setAttribute("aria-checked",String(dark));save();refreshIcons();}
function setProfileUI(){const name=state.profile.name||"Student";const first=name.trim().split(/\s+/)[0]||"Student";$("welcomeName").textContent=first;$("miniName").textContent=name;$("miniEmail").textContent=state.profile.email||"Keep learning";$("miniAvatar").textContent=(name[0]||"S").toUpperCase();$("topAvatar").textContent=(name[0]||"S").toUpperCase();$("profileName").value=state.profile.name;$("profileEmail").value=state.profile.email;}
function go(view){currentView=view;document.querySelectorAll(".view").forEach(el=>el.classList.toggle("active",el.id===`view-${view}`));document.querySelectorAll(".nav-link[data-view]").forEach(el=>el.classList.toggle("active",el.dataset.view===view));const labels={dashboard:"Dashboard",tasks:"My tasks",calendar:"Calendar",completed:"Completed",settings:"Settings"};$("breadcrumbCurrent").textContent=labels[view]||"Dashboard";$("sidebar").classList.remove("open");render();window.scrollTo({top:0,behavior:"smooth"});}
function taskIsOverdue(t){return !t.done&&t.date<todayISO();}
function taskMarkup(t){const done=t.done;return `<div class="task-row ${done?"is-done":""}" data-id="${escapeHTML(t.id)}">
  <button class="task-check ${done?"done":""}" data-action="toggle" data-id="${escapeHTML(t.id)}" aria-label="${done?"Mark as to do":"Mark completed"}">${done?icon("check"):""}</button>
  <div class="task-main"><span class="task-title">${escapeHTML(t.title)}</span><span class="task-sub">${escapeHTML(t.subject||"Personal")} · ${escapeHTML(t.duration||"")}${t.description?` · ${escapeHTML(t.description)}`:""}</span></div>
  <span class="priority ${escapeHTML(t.priority)}">${escapeHTML(t.priority)}</span>
  <span class="task-date">${icon("calendar")} ${formatDate(t.date,{day:"numeric",month:"short"})}${taskIsOverdue(t)?' <b class="overdue-label">Overdue</b>':""}</span>
  <div class="row-actions"><button data-action="edit" data-id="${escapeHTML(t.id)}" aria-label="Edit task">${icon("pencil")}</button><button data-action="delete" data-id="${escapeHTML(t.id)}" aria-label="Delete task">${icon("trash-2")}</button></div>
</div>`;}
function emptyState(title,copy,ico="notebook-pen"){return `<div class="empty-state"><span class="empty-icon">${icon(ico)}</span><strong>${title}</strong><p>${copy}</p></div>`;}
function sortTasks(a,b){return a.date.localeCompare(b.date)||({high:0,medium:1,low:2}[a.priority]-{high:0,medium:1,low:2}[b.priority]);}
function renderDashboard(){
 const total=state.tasks.length,done=state.tasks.filter(t=>t.done).length,pending=total-done,overdue=state.tasks.filter(taskIsOverdue).length,pct=total?Math.round(done/total*100):0;
 $("statTotal").textContent=total;$("statPending").textContent=pending;$("statCompleted").textContent=done;$("statOverdue").textContent=overdue;
 $("progressPercent").textContent=pct+"%";$("progressBar").style.width=pct+"%";
 $("progressMessage").textContent=total===0?"Add your first task and start building momentum.":pct===100?"Amazing work — you completed everything!": "Every completed task is a step forward.";
 $("navTaskCount").textContent=pending;
 const upcoming=state.tasks.filter(t=>!t.done).sort(sortTasks).slice(0,5);
 $("dashboardTaskList").innerHTML=upcoming.length?upcoming.map(taskMarkup).join(""):emptyState("You're all caught up!","Add a task whenever you have something new to work on.","check-circle-2");
}
function renderTasks(){
 const q=$("taskSearch").value.trim().toLowerCase(),status=$("statusFilter").value,priority=$("priorityFilter").value;
 let list=state.tasks.filter(t=>(!q||`${t.title} ${t.subject} ${t.description}`.toLowerCase().includes(q))&&(status==="all"||(status==="completed"?t.done:!t.done))&&(priority==="all"||t.priority===priority)).sort((a,b)=>Number(a.done)-Number(b.done)||sortTasks(a,b));
 $("allTaskList").innerHTML=list.length?list.map(taskMarkup).join(""):emptyState("No matching tasks","Try changing your filters or add a new task.","search");
}
function renderCompleted(){const list=state.tasks.filter(t=>t.done).sort(sortTasks);$("completedTaskList").innerHTML=list.length?list.map(taskMarkup).join(""):emptyState("Nothing completed yet","Finished tasks will appear here. You can mark a task complete from My tasks.","check-circle-2");}
function renderCalendar(){
 const y=calendarCursor.getFullYear(),m=calendarCursor.getMonth(),first=new Date(y,m,1),start=first.getDay(),days=new Date(y,m+1,0).getDate(),prevDays=new Date(y,m,0).getDate();
 $("calendarMonth").textContent=calendarCursor.toLocaleDateString(undefined,{month:"long",year:"numeric"});
 let html="";
 for(let i=0;i<42;i++){let dateNum,monthOffset=0;if(i<start){dateNum=prevDays-start+i+1;monthOffset=-1;}else if(i>=start+days){dateNum=i-(start+days)+1;monthOffset=1;}else dateNum=i-start+1;
  const d=new Date(y,m+monthOffset,dateNum),iso=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`,items=state.tasks.filter(t=>t.date===iso);
  html+=`<button class="day-cell ${monthOffset?"muted":""} ${iso===todayISO()?"today":""} ${iso===selectedDate?"selected":""}" data-date="${iso}"><span class="day-number">${dateNum}</span><span class="day-dots">${items.slice(0,3).map(t=>`<i class="${t.priority}"></i>`).join("")}</span></button>`;
 }
 $("calendarDays").innerHTML=html;renderSelectedDay();
}
function renderSelectedDay(){const d=dateFromISO(selectedDate);$("selectedDateTitle").textContent=d.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});const items=state.tasks.filter(t=>t.date===selectedDate).sort(sortTasks);$("selectedDayTasks").innerHTML=items.length?items.map(t=>`<div class="mini-task"><strong>${escapeHTML(t.title)}</strong><small>${escapeHTML(t.subject||"Personal")} · ${t.done?"Completed":t.priority+" priority"}</small></div>`).join(""):'<p class="mini-empty">No tasks planned for this date. Enjoy the free time or add a new task.</p>';}
function render(){renderDashboard();if(currentView==="tasks")renderTasks();if(currentView==="completed")renderCompleted();if(currentView==="calendar")renderCalendar();setProfileUI();refreshIcons();}
function openModal(task=null,defaultDate=null){
 $("taskForm").reset();$("taskId").value=task?.id||"";$("modalTitle").textContent=task?"Edit task":"Add a new task";
 $("taskTitle").value=task?.title||"";$("taskSubject").value=task?.subject||"";$("taskDate").value=task?.date||defaultDate||todayISO();$("taskPriority").value=task?.priority||"medium";$("taskDuration").value=task?.duration||"30 min";$("taskDescription").value=task?.description||"";
 $("taskModal").classList.add("open");$("taskModal").setAttribute("aria-hidden","false");setTimeout(()=>$("taskTitle").focus(),50);
}
function closeModal(){$("taskModal").classList.remove("open");$("taskModal").setAttribute("aria-hidden","true");}
function findTask(id){return state.tasks.find(t=>t.id===id);}
function handleTaskAction(e){const btn=e.target.closest("[data-action]");if(!btn)return;const t=findTask(btn.dataset.id);if(!t)return;
 if(btn.dataset.action==="toggle"){t.done=!t.done;save();render();notify(t.done?"Task completed — well done!":"Task moved back to to do.");}
 if(btn.dataset.action==="edit")openModal(t);
 if(btn.dataset.action==="delete"){if(confirm(`Delete "${t.title}"? This cannot be undone.`)){state.tasks=state.tasks.filter(x=>x.id!==t.id);save();render();notify("Task deleted.");}}
}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("quickAdd").addEventListener("click",()=>openModal());$("taskAdd").addEventListener("click",()=>openModal());$("calendarAdd").addEventListener("click",()=>openModal(null,selectedDate));
$("closeModal").addEventListener("click",closeModal);$("cancelModal").addEventListener("click",closeModal);
$("taskModal").addEventListener("click",e=>{if(e.target===$("taskModal"))closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
$("taskForm").addEventListener("submit",e=>{e.preventDefault();const id=$("taskId").value;const task={id:id||uid(),title:$("taskTitle").value.trim(),subject:$("taskSubject").value.trim(),date:$("taskDate").value,priority:$("taskPriority").value,duration:$("taskDuration").value,description:$("taskDescription").value.trim(),done:id?(findTask(id)?.done||false):false};if(!task.title||!task.date)return;if(id){const index=state.tasks.findIndex(t=>t.id===id);if(index>=0)state.tasks[index]=task;}else state.tasks.push(task);save();closeModal();render();notify(id?"Task updated.":"New task added.");});
$("dashboardTaskList").addEventListener("click",handleTaskAction);$("allTaskList").addEventListener("click",handleTaskAction);$("completedTaskList").addEventListener("click",handleTaskAction);
["taskSearch","statusFilter","priorityFilter"].forEach(id=>$(id).addEventListener("input",renderTasks));
$("prevMonth").addEventListener("click",()=>{calendarCursor.setMonth(calendarCursor.getMonth()-1);renderCalendar();});$("nextMonth").addEventListener("click",()=>{calendarCursor.setMonth(calendarCursor.getMonth()+1);renderCalendar();});$("goToday").addEventListener("click",()=>{calendarCursor=new Date();selectedDate=todayISO();renderCalendar();});
$("calendarDays").addEventListener("click",e=>{const cell=e.target.closest("[data-date]");if(!cell)return;selectedDate=cell.dataset.date;renderCalendar();});
function toggleTheme(){setTheme(!state.dark);}
$("themeToggle").addEventListener("click",toggleTheme);$("settingsTheme").addEventListener("click",toggleTheme);
$("profileForm").addEventListener("submit",e=>{e.preventDefault();state.profile={name:$("profileName").value.trim()||"Student",email:$("profileEmail").value.trim()};save();setProfileUI();notify("Profile saved.");});
$("profileShortcut").addEventListener("click",()=>go("settings"));$("topAvatar").addEventListener("click",()=>go("settings"));
$("resetData").addEventListener("click",()=>{if(confirm("Reset all saved tasks and profile details and restore the sample tasks?")){state={tasks:starter.map(x=>({...x})),profile:{name:"Student",email:""},dark:false};save();setTheme(false);go("dashboard");notify("Sample data restored.");}});
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});$("welcomeDate").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"}).toUpperCase();$("year").textContent=new Date().getFullYear();
setTheme(state.dark);setProfileUI();render();