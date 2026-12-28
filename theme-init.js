(function(){var t=null;try{t=localStorage.getItem("rwzj_theme");}catch(e){}
if(t!=="dark"&&t!=="light"){t=(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";}
document.documentElement.setAttribute("data-theme",t);
var m=document.getElementById("meta-theme");if(m)m.setAttribute("content",(t==="dark")?"#131217":"#F6F4EF");
try{var f=localStorage.getItem("rwzj_fs");if(f==="1"||f==="2")document.documentElement.setAttribute("data-fs",f);}catch(e){}
try{var l=localStorage.getItem("rwzj_lh");if(l==="1"||l==="2")document.documentElement.setAttribute("data-lh",l);}catch(e){}})();
