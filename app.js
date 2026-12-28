(function(){
"use strict";
var d=document,w=window;
var ROOT=d.body.dataset.root||"";
function $(s,c){return (c||d).querySelector(s);}
function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s));}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}

/* ---------- 轻提示 ---------- */
var toastT;
function toast(msg){
  var t=$("#toast");
  if(!t)return;
  t.textContent=msg;t.classList.add("show");
  clearTimeout(toastT);
  toastT=setTimeout(function(){t.classList.remove("show");},2200);
}

/* ---------- 夜间模式 ---------- */
var tb=$("#theme-toggle");
if(tb){
  var applyTheme=function(t){
    tb.textContent=(document.documentElement.lang==="en")?((t==="dark")?"Light":"Dark"):((t==="dark")?"日间":"夜间");
    tb.setAttribute("aria-label",(t==="dark")?"切换到浅色模式":"切换到深色模式");
    var m=$('meta[name="theme-color"]');
    if(m)m.setAttribute("content",(t==="dark")?"#131217":"#F6F4EF");
  };
  applyTheme(d.documentElement.getAttribute("data-theme")||"light");
  tb.addEventListener("click",function(){
    var t=(d.documentElement.getAttribute("data-theme")==="dark")?"light":"dark";
    d.documentElement.setAttribute("data-theme",t);
    try{localStorage.setItem("rwzj_theme",t);}catch(e){}
    applyTheme(t);
  });
  /* 用户没手动选过时，跟随系统偏好变化 */
  try{
    var mq=w.matchMedia("(prefers-color-scheme: dark)");
    var onSys=function(e){
      var sv=null;try{sv=localStorage.getItem("rwzj_theme");}catch(err){}
      if(sv==="dark"||sv==="light")return;
      var t=e.matches?"dark":"light";
      d.documentElement.setAttribute("data-theme",t);
      applyTheme(t);
    };
    if(mq.addEventListener)mq.addEventListener("change",onSys);
    else if(mq.addListener)mq.addListener(onSys);
  }catch(e){}
}

/* ---------- 收藏 ---------- */
function favs(){try{return JSON.parse(localStorage.getItem("rwzj_favs")||"[]");}catch(e){return[];}}
function setFavs(a){try{localStorage.setItem("rwzj_favs",JSON.stringify(a));}catch(e){}updateBadge();}
function updateBadge(){
  var b=$("#fav-badge");
  if(!b)return;
  var n=favs().length;
  b.textContent=n;
  b.hidden=(n===0);
}
updateBadge();
var fb=$("#fav-btn");
if(fb){
  var slug=fb.dataset.slug;
  var paint=function(){
    var on=favs().indexOf(slug)>-1;
    fb.classList.toggle("on",on);
    fb.setAttribute("aria-pressed",on?"true":"false");
    fb.innerHTML=on?"★ 已收藏":"☆ 收藏";
  };
  paint();
  fb.addEventListener("click",function(){
    var a=favs();
    var i=a.indexOf(slug);
    if(i>-1){a.splice(i,1);toast("已从收藏夹移除");}
    else{a.push(slug);toast("已加入收藏夹");}
    setFavs(a);paint();
  });
}
d.addEventListener("click",function(e){
  var b=e.target.closest("[data-unfav]");
  if(!b)return;
  var a=favs();
  var i=a.indexOf(b.dataset.unfav);
  if(i>-1)a.splice(i,1);
  setFavs(a);
  renderFavs();
  toast("已从收藏夹移除");
});
function renderFavs(){
  var box=$("#fav-list");
  if(!box)return;
  var a=favs();
  if(!a.length){
    box.innerHTML='<p class="empty-note">☆<br>收藏夹还是空的。<br>打开任意一篇文章，在工具栏点亮「☆ 收藏」，它就会出现在这里。<br><span class="tip">收藏保存在本机浏览器中，不会上传到任何服务器。</span></p>';
    return;
  }
  var bySlug={};
  ((w.SITE?SITE.articles:[]).concat((w.SITE&&SITE.essays)||[])).forEach(function(x){bySlug[x.slug]=x;});
  box.innerHTML=a.map(function(s){
    var x=bySlug[s];
    if(!x)return"";
    return '<div class="fav-row"><img class="fav-thumb" src="'+ROOT+(x.cover||"")+'" alt="" loading="lazy" width="1600" height="900"><div><a class="t link-anim" href="'+ROOT+x.url+'">'+esc(x.title)+'</a><p class="fav-meta num">'+esc(x.cat)+" · "+x.date+'</p></div><button class="tool-btn" type="button" data-unfav="'+s+'">移除</button></div>';
  }).join("");
}
if(d.body.dataset.page==="favorites")renderFavs();

/* ---------- 复制链接 / 复制引用 ---------- */
function copyText(text,okMsg,onFail){
  var ok=function(){toast(okMsg);};
  var fallback=function(){
    var ta=d.createElement("textarea");
    ta.value=text;d.body.appendChild(ta);ta.select();
    var done=false;
    try{done=d.execCommand("copy");}catch(e){}
    d.body.removeChild(ta);
    if(done){toast(okMsg);return;}
    if(onFail){onFail(text);return;}
    toast("复制失败，请手动选中复制");
  };
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(ok,fallback);
  }else fallback();
}
/* 复制不了时，直接把文本摊开并选中，让读者手动复制 */
function showCopyBox(afterEl,text,label){
  var el=d.getElementById("copy-fallback");
  if(el&&el.parentNode)el.parentNode.removeChild(el);
  el=d.createElement("p");el.id="copy-fallback";el.className="copy-fallback";
  el.innerHTML=esc(label)+"（长按或点选复制）：<span>"+esc(text)+"</span>";
  afterEl.parentNode.insertBefore(el,afterEl.nextSibling);
  var sp=el.getElementsByTagName("span")[0];
  try{
    if(sp&&w.getSelection){var r=d.createRange();r.selectNodeContents(sp);var s=w.getSelection();s.removeAllRanges();s.addRange(r);}
  }catch(e){}
  setTimeout(function(){if(el&&el.parentNode)el.parentNode.removeChild(el);},45000);
}
var sb=$("#share-btn");
if(sb){
  sb.addEventListener("click",function(){copyText(location.href,"链接已复制，去分享吧",function(t){showCopyBox(sb,t,"文章链接");});});
}
/* 引用格式：可切换 默认 / GB/T 7714 / APA */
var cb=$("#cite-btn");
if(cb){
  cb.addEventListener("click",function(ev){
    ev.preventDefault();
    var slug=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");
    var a=null;
    (((w.SITE&&SITE.articles)||[]).concat((w.SITE&&SITE.essays)||[])).forEach(function(x){if(x.slug===slug)a=x;});
    var dd=new Date(),p=function(n){return (n<10?"0":"")+n;};
    var today=dd.getFullYear()+"-"+(p(dd.getMonth()+1))+"-"+p(dd.getDate());
    var title=a?a.title:(document.title||"").replace(/ · .*$/,"");
    var when=a?a.dateCN:"";
    var iso=(a&&a.date)?a.date.replace(/\./g,"-"):today;
    var url=location.origin+location.pathname;
    var FM=[];
    FM.push(["默认",("洛安：《"+title+"》，《人文札记》，"+when+"。"+url+"（访问于 "+today+"）")]);
    FM.push(["GB/T 7714","洛安. "+title+"[EB/OL]. 人文札记, "+iso+". "+url+"."]);
    FM.push(["APA","洛安. ("+(iso||"").slice(0,4)+"). "+title+". 人文札记. 取自 "+url]);
    var bkey="luoan"+String(slug||"").replace(/[^a-z0-9]/gi,"");
    FM.push(["BibTeX","@misc{"+bkey+",\n  author = {洛安},\n  title = {"+title+"},\n  year = {"+(iso||"").slice(0,4)+"},\n  howpublished = {人文札记},\n  url = {"+url+"},\n  note = {访问于 "+today+"}\n}"]);
    var old=document.querySelector(".cite-menu");
    if(old)old.parentNode.removeChild(old);
    var menu=document.createElement("div");
    menu.className="cite-menu";
    menu.innerHTML=FM.map(function(f,i){return '<button type="button" data-i="'+i+'">'+f[0]+'</button>';}).join("");
    document.body.appendChild(menu);
    var r=cb.getBoundingClientRect();
    var top=r.bottom+window.scrollY+6, left=Math.min(r.left+window.scrollX, window.innerWidth-210);
    menu.style.top=top+"px"; menu.style.left=Math.max(8,left)+"px";
    menu.addEventListener("click",function(e2){
      var b=e2.target.closest("button[data-i]"); if(!b)return;
      var i=Number(b.getAttribute("data-i"));
      copyText(FM[i][1],"已复制："+FM[i][0]+" 格式",function(t){showCopyBox(cb,t,"引用格式");});
      if(menu.parentNode)menu.parentNode.removeChild(menu);
    });
    setTimeout(function(){document.addEventListener("click",function once(e3){if(!menu.contains(e3.target)&&e3.target!==cb){if(menu.parentNode)menu.parentNode.removeChild(menu);}document.removeEventListener("click",once);});},0);
  });
}

/* ---------- 分享文案 ---------- */
var pb=$("#promo-btn");
if(pb){
  pb.addEventListener("click",function(){
    var slug=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");
    var a=null;
    (((w.SITE&&SITE.articles)||[]).concat((w.SITE&&SITE.essays)||[])).forEach(function(x){if(x.slug===slug)a=x;});
    var title=a?a.title:(d.title||"").replace(/ · .*$/,"");
    var sf=d.querySelector("p.standfirst");
    var desc=sf?sf.textContent.replace(/\s+/g," ").trim():"";
    var cat=a?a.cat:"";
    var txt=title+"\n"+desc+"\n—— 人文札记 · "+cat+"\n"+location.origin+location.pathname;
    copyText(txt,"分享文案已复制，可直接发到豆瓣、知乎或小红书",function(t){showCopyBox(pb,t,"分享文案");});
  });
}

/* ---------- 字号 ---------- */
function curFs(){var v=parseInt(d.documentElement.dataset.fs||"0",10);return isNaN(v)?0:v;}
function setFs(v){
  if(v==="0")delete d.documentElement.dataset.fs;
  else d.documentElement.dataset.fs=v;
  try{localStorage.setItem("rwzj_fs",v);}catch(e){}
}
var fmin=$("#fs-minus"),fplus=$("#fs-plus");
if(fmin)fmin.addEventListener("click",function(){setFs(String(Math.max(0,curFs()-1)));});
if(fplus)fplus.addEventListener("click",function(){setFs(String(Math.min(2,curFs()+1)));});

/* ---------- 滚动显现（交错入场） + 导航滚动态 ---------- */
var io=("IntersectionObserver"in w)?new IntersectionObserver(function(es){
  es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});
},{threshold:.08,rootMargin:"0px 0px -6% 0px"}):null;
$$(".reveal:not(.in)").forEach(function(el,i){
  el.style.transitionDelay=((i%6)*70)+"ms";
  if(io)io.observe(el);else el.classList.add("in");
});
var siteHead=$("#site-head");
if(siteHead){
  var headState=function(){siteHead.classList.toggle("scrolled",(w.scrollY||0)>10);};
  w.addEventListener("scroll",headState,{passive:true});
  headState();
}

/* ---------- 首页分类筛选 ---------- */
var filterBox=$("#filter");
if(filterBox){
  var btns=$$("button",filterBox);
  var items=$$("#list .item");
  var featured=$("#featured");
  var emptyEl=$("#list-empty"), emptyAll=$("#list-empty-all");
  var applyFilter=function(cat){
    btns.forEach(function(b){b.classList.toggle("on",b.dataset.cat===cat);});
    if(featured)featured.hidden=!!cat;
    items.forEach(function(it){
      it.hidden=cat?(it.dataset.cat!==cat&&!(cat==="交叉学科"&&it.dataset.cross==="1")):it.classList.contains("newest");
    });
    if(emptyEl){
      var shown=0;
      items.forEach(function(it){if(!it.hidden)shown++;});
      emptyEl.hidden=shown>0;
    }
  };
  if(emptyAll)emptyAll.addEventListener("click",function(){applyFilter("");});
  btns.forEach(function(b){b.addEventListener("click",function(){applyFilter(b.dataset.cat);});});
  applyFilter("");
}

/* ---------- 标签页筛选 ---------- */
var tagList=$("#tag-list");
if(tagList&&w.SITE){
  var chips=$$(".chip");
  var cur=$("#tag-current");
  var row=function(x){
    return '<div class="arow"><a class="t link-anim" href="'+ROOT+x.url+'">'+esc(x.title)+'</a><span class="dots"></span><span class="d">'+x.date.slice(5)+"</span></div>";
  };
  var renderTag=function(label,list){
    cur.textContent=label+" · "+list.length+" 篇";
    tagList.innerHTML=list.length?list.map(row).join(""):'<p class="empty-note">这个学科下暂时没有文章。</p>';
  };
  var POOL=(SITE.articles||[]).concat(SITE.essays||[]);
  var byCat=function(c){return POOL.filter(function(x){return c==="交叉学科"?!!x.cross:x.cat===c;});};
  var byTag=function(t){return POOL.filter(function(x){return (x.tags||[]).indexOf(t)>-1;});};
  chips.forEach(function(ch){
    ch.addEventListener("click",function(){
      chips.forEach(function(c){c.classList.remove("on");});
      ch.classList.add("on");
      var v=ch.dataset.val;
      var list=(ch.dataset.kind==="cat")?(v?byCat(v):POOL):byTag(v);
      renderTag(ch.dataset.label,list);
    });
  });
  var h=decodeURIComponent(location.hash||"");
  if(h.indexOf("#cat-")===0){
    var c=h.slice(5);
    chips.forEach(function(ch){if(ch.dataset.kind==="cat"&&ch.dataset.val===c)ch.click();});
  }else if(h.indexOf("#tag-")===0){
    var t2=h.slice(5);
    chips.forEach(function(ch){if(ch.dataset.kind==="tag"&&ch.dataset.val===t2)ch.click();});
  }
}

/* ---------- 留言板（后端可切换：Supabase / 自建 API · 断线可暂存补发） ---------- */
var gbForm=$("#gb-form");
if(gbForm){
  var GB=(w.SITE&&SITE.guestbook)||null;
  var gbName=$("#gb-name"),gbText=$("#gb-text"),gbCnt=$("#gb-count"),gbBox=$("#gb-list"),gbBtn=gbForm.querySelector('button[type="submit"]'),gbQNote=$("#gb-queue-note");
  var gbRows=[];
  var GB_Q="rwzj_gb_queue",GB_S="rwzj_gb_sent";
  var gbRd=function(k,d){try{var v=JSON.parse(localStorage.getItem(k)||"");return (v&&v.length!==undefined)?v:d;}catch(e){return d;}};
  var gbWr=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  var gbQ=function(){return gbRd(GB_Q,[]);};
  var gbQNote2=function(){
    if(!gbQNote)return;
    var n=gbQ().length;
    if(!n){gbQNote.hidden=true;gbQNote.textContent="";return;}
    gbQNote.hidden=false;
    gbQNote.textContent="⏳ 有 "+n+" 条留言暂存在本机，联网后会自动补发（请不要清除浏览器数据）。";
  };
  var gbQSet=function(q){gbWr(GB_Q,q);gbQNote2();};
  var gbWasSent=function(n,m){var f=n+"|"+m,now=Date.now();return gbRd(GB_S,[]).some(function(x){return x.f===f&&now-(x.t||0)<1800000;});};
  var gbMarkSent=function(n,m){var now=Date.now();var arr=gbRd(GB_S,[]).filter(function(x){return now-(x.t||0)<86400000;});arr.push({f:n+"|"+m,t:now});gbWr(GB_S,arr);};
  var fmtGb=function(t){var dt=new Date(t);var p=function(x){return (x<10?"0":"")+x;};return dt.getFullYear()+"."+p(dt.getMonth()+1)+"."+p(dt.getDate())+" "+p(dt.getHours())+":"+p(dt.getMinutes());};
  var gbRender=function(){
    if(!(gbRows&&gbRows.length)){gbBox.innerHTML='<p class="empty-note">还没有留言。<br>来做第一个吧。</p>';return;}
    gbBox.innerHTML=gbRows.map(function(m){
      var nick=m.nickname||"匿名的读者";
      return '<div class="gb-item"><span class="gb-ava" aria-hidden="true">'+esc(nick.charAt(0))+'</span><div class="gb-main"><p class="gb-meta"><strong>'+esc(nick)+"</strong> · "+fmtGb(m.created_at)+'</p><p class="gb-c">'+esc(m.message)+"</p></div></div>";
    }).join("");
  };
  var gbFetch=function(url,opt,ms){
    opt=opt||{};
    var ctl=(typeof AbortController!=="undefined")?new AbortController():null;
    if(ctl)opt.signal=ctl.signal;
    var tid=setTimeout(function(){if(ctl)ctl.abort();},ms||10000);
    return fetch(url,opt).then(function(r){clearTimeout(tid);return r;},function(e){clearTimeout(tid);throw e;});
  };
  var gbHandleFail=function(r){
    if(r.ok)return true;
    var st=r.status;
    return r.text().then(function(t){
      if(st>=500)throw {net:true};
      throw {net:false,code:st,detail:String(t).slice(0,120)};
    });
  };
  var gbProvider=function(){
    if(!GB)return null;
    if(GB.type==="api"&&GB.endpoint){
      var base=String(GB.endpoint).replace(/\/+$/,"");
      var hd={"Content-Type":"application/json"};
      if(GB.token)hd["Authorization"]="Bearer "+GB.token;
      return {
        kind:"api",
        load:function(limit){
          return gbFetch(base+"?limit="+(limit||200)+"&_="+Date.now(),{headers:hd},9000)
            .then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json();})
            .then(function(d){return (d&&d.messages)?d.messages:((d&&d.rows)?d.rows:(d instanceof Array?d:[]));});
        },
        add:function(nick,msg){
          return gbFetch(base,{method:"POST",headers:hd,body:JSON.stringify({nickname:nick,message:msg})},12000).then(gbHandleFail);
        }
      };
    }
    if(GB.url&&GB.key){
      var table=GB.table||"guestbook";
      var api=GB.url.replace(/\/+$/,"")+"/rest/v1/"+table;
      var h1={"apikey":GB.key,"Authorization":"Bearer "+GB.key,"Content-Type":"application/json"};
      var h2={"apikey":GB.key,"Authorization":"Bearer "+GB.key,"Content-Type":"application/json","Prefer":"return=minimal"};
      return {
        kind:"supabase",
        load:function(limit){
          return gbFetch(api+"?select=id,nickname,message,created_at&order=created_at.desc&limit="+(limit||200),{headers:h1},9000)
            .then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json();});
        },
        add:function(nick,msg){
          return gbFetch(api,{method:"POST",headers:h2,body:JSON.stringify({nickname:nick,message:msg})},12000).then(gbHandleFail);
        }
      };
    }
    return null;
  };
  var GBACK=gbProvider();
  if(!GBACK){
    gbBox.innerHTML='<p class="empty-note">留言板后端尚未配置：请在 config.js 里填入后端地址（支持 Supabase 或自建 API）。</p>';
    if(gbBtn)gbBtn.disabled=true;
  }else{
    var gbLoading=false,gbFlushing=false;
    var gbLoad=function(){
      if(gbLoading)return;
      gbLoading=true;
      GBACK.load(200).then(function(rows){
        gbLoading=false;
        gbRows=rows||[];
        gbRender();
        var cl=$("#gb-count-line");
        if(cl)cl.textContent="最新留言 · 共 "+gbRows.length+" 条";
        if(gbQ().length)gbFlush();
      }).catch(function(){
        gbLoading=false;
        var q=gbQ().length;
        gbBox.innerHTML='<p class="empty-note">暂时连不上留言服务器（可能正在唤醒或网络不稳）。<br>'+(q?("本机已暂存 "+q+" 条，联网后会自动补发。"):"你写的内容会先存到本机，联网后自动补发。")+'</p>';
      });
    };
    var gbFlush=function(){
      if(gbFlushing)return;
      if(!gbQ().length)return;
      gbFlushing=true;
      var next=function(){
        var item=gbQ()[0];
        if(!item){gbFlushing=false;gbQNote2();gbLoad();return;}
        if(gbWasSent(item.n,item.m)){gbQSet(gbQ().filter(function(x){return x.i!==item.i;}));next();return;}
        GBACK.add(item.n,item.m).then(function(){
          gbMarkSent(item.n,item.m);
          gbQSet(gbQ().filter(function(x){return x.i!==item.i;}));
          toast("已补发 1 条暂存的留言");
          next();
        }).catch(function(){gbFlushing=false;gbQNote2();});
      };
      next();
    };
    var gbQueueAdd=function(nick,msg){
      var arr=gbQ();
      arr.push({i:String(Date.now())+Math.random().toString(16).slice(2,6),n:nick,m:msg,t:Date.now()});
      gbQSet(arr);
    };
    gbQNote2();
    gbLoad();
    w.addEventListener("online",function(){toast("网络恢复了，正在补发暂存的留言");gbFlush();});
    setInterval(function(){if(gbQ().length)gbFlush();},30000);
    gbText.addEventListener("input",function(){gbCnt.textContent=gbText.value.length+"/500";});
    gbForm.addEventListener("submit",function(e){
      e.preventDefault();
      var msg=gbText.value.trim();
      if(!msg){toast("先写点什么再发布");return;}
      if(msg.length>500)msg=msg.slice(0,500);
      var last=0;
      try{last=parseInt(localStorage.getItem("rwzj_gb_last")||"0",10)||0;}catch(err){}
      if(Date.now()-last<30000){toast("慢一点，两次留言间隔 30 秒");return;}
      var nick=(gbName.value.trim()||"匿名").slice(0,20);
      if(gbBtn){gbBtn.disabled=true;gbBtn.textContent="提交中…";}
      var done=function(){if(gbBtn){gbBtn.disabled=false;gbBtn.textContent="提交留言";}};
      var keep=function(netBroken){
        try{localStorage.setItem("rwzj_gb_last",String(Date.now()));}catch(err){}
        gbText.value="";gbCnt.textContent="0/500";
        if(netBroken){
          gbQueueAdd(nick,msg);
          toast("服务器暂时联系不上，已暂存在本机，稍后自动补发");
          gbQNote2();
          setTimeout(gbFlush,6000);
        }else{
          gbMarkSent(nick,msg);
          toast("已提交，审核通过后显示");
          gbLoad();
        }
      };
      GBACK.add(nick,msg).then(function(){keep(false);}).catch(function(err){
        if(err&&err.net===false){toast("服务器拒绝了这条留言（"+err.code+"），请检查内容后重试");return;}
        keep(true);
      }).then(done);
    });
  }
}

/* ---------- 全站检索 ---------- */
var overlay=$("#search-overlay");
if(overlay&&w.SITE){
  var sInput=$("#search-input"),sResults=$("#search-results");
  var INDEX=((SITE.articles||[]).concat(SITE.essays||[])).map(function(a){
    return {slug:a.slug,title:a.title,cat:a.cat,date:a.date,tags:a.tags,stand:a.stand,url:ROOT+a.url,text:a.text||""};
  });
  // ── 检索数据分两级 ──
  // 一级：data-text.js（仅章节位置，约 12KB，随搜索打开加载）
  // 二级：data-full/<slug>.js（单篇正文，命中后才拉）
  var VER=(function(){var el=document.querySelector('script[src*="app.js?v="]');return el?el.src.split("?v=")[1]:"1";})();
  var loadingText=false, textReady=false;
  var SECS={}, textCache={}, pending={};
  // 单次搜索允许补拉的分片：最多 8 篇，且每个关键词只补一轮
  var fullBudget={used:false,max:8,done:{}};

  var attachIndex=function(){
    INDEX.forEach(function(x){
      x.secs=SECS[x.slug]||x.secs||[];
      x.text=textCache[x.slug]||x.text||"";
    });
  };

  // 按需加载若干篇正文；全部到位后回调
  var loadFull=function(slugs,cb){
    var need=slugs.filter(function(k){return !textCache[k]&&!pending[k];});
    var done=function(){
      var left=slugs.filter(function(k){return pending[k];});
      if(!left.length){attachIndex();cb&&cb();}
    };
    if(!need.length){done();return;}
    need.forEach(function(k){
      pending[k]=true;
      var sc=document.createElement("script");
      sc.src=ROOT+"data-full/"+encodeURIComponent(k)+".js?v="+VER;
      sc.onload=function(){
        pending[k]=false;
        var T=w.SITE_TXT||{};
        if(T[k]!=null)textCache[k]=T[k];
        done();
      };
      sc.onerror=function(){pending[k]=false;done();};
      document.head.appendChild(sc);
    });
  };

  var ensureText=function(){
    if(textReady||loadingText)return;
    loadingText=true;
    var sc=document.createElement("script");
    sc.src=ROOT+"data-text.js?v="+VER;
    sc.onload=function(){
      textReady=true;loadingText=false;
      SECS=w.SITE_TEXT_INDEX||{};
      attachIndex();
      if(sInput&&sInput.value){renderResults(sInput.value);}
    };
    sc.onerror=function(){loadingText=false;};
    document.head.appendChild(sc);
  };
  ["focus","input"].forEach(function(ev){if(sInput)sInput.addEventListener(ev,function(){
    if(ev==="input"){fullBudget={used:false,max:8,done:{}};}
    ensureText();ensureExtra();
  });});
  var extraLoaded=false;
  var ensureExtra=function(){
    if(extraLoaded)return;
    extraLoaded=true;
    var sc2=document.createElement("script");
    sc2.src=ROOT+"data-search.js?v="+VER;
    sc2.onload=function(){(w.SEARCH_EXTRA||[]).forEach(function(x){INDEX.push(x);});if(sInput&&sInput.value){renderResults(sInput.value);}};
    document.head.appendChild(sc2);
  };
  var SPECIALS={"\\":"\\\\","(":"\\(",")":"\\)","[":"\\[","]":"\\]","{":"\\{","}":"\\}","*":"\\*","+":"\\+","?":"\\?",".":"\\.","|":"\\|","^":"\\^","$":"\\$"};
  var reEsc=function(k){var o="";for(var i=0;i<k.length;i++){var c=k.charAt(i);o+=(SPECIALS[c]||c);}return o;};
  var hl=function(s,keys){
    var out=esc(s);
    keys.forEach(function(k){
      if(!k)return;
      out=out.replace(new RegExp("("+reEsc(k)+")","gi"),"<mark>$1</mark>");
    });
    return out;
  };
  var runSearch=function(q){
    var keys=q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if(!keys.length)return[];
    var _base = INDEX.map(function(a){
      var score=0,ok=true,first=-1;
      var title=a.title.toLowerCase(),cat=(a.cat+(a.cross?" 交叉学科":"")).toLowerCase(),stand=(a.stand||"").toLowerCase(),tags=(a.tags||[]).join(" ").toLowerCase(),text=(a.text||"").toLowerCase();
      keys.forEach(function(k){
        var hit=false;
        if(title.indexOf(k)>-1){score+=10;hit=true;}
        if(cat.indexOf(k)>-1){score+=4;hit=true;}
        if(tags.indexOf(k)>-1){score+=3;hit=true;}
        if(stand.indexOf(k)>-1){score+=3;hit=true;}
        var ti=text.indexOf(k);
        if(ti>-1){score+=1;hit=true;if(first<0)first=ti;}
        if(!hit)ok=false;
      });
      if(!ok)return null;
      var snippet="";
      if(first>-1){
        var st=Math.max(0,first-42);
        snippet=(st>0?"……":"")+a.text.slice(st,first+84)+"……";
      }
      var sec=null;
      if(first>-1&&a.secs&&a.secs.length){for(var si=0;si<a.secs.length;si++){if(a.secs[si][0]<=first)sec=a.secs[si];}}
      return {a:a,score:score,snippet:snippet,sec:sec};
    }).filter(Boolean);
    var _notes = (w.SITE && w.SITE.notes) || [];
    _notes.forEach(function(n){
      var score=0, ok=true, first=-1;
      var title=String(n.title||"").toLowerCase(), cat=String(n.cat||"").toLowerCase(),
          stand=String(n.stand||"").toLowerCase(), text=String(n.text||"").toLowerCase();
      keys.forEach(function(k){
        var hit=false;
        if(title.indexOf(k)>-1){score+=10;hit=true;}
        if(cat.indexOf(k)>-1){score+=4;hit=true;}
        if(stand.indexOf(k)>-1){score+=3;hit=true;}
        var ti=text.indexOf(k);
        if(ti>-1){score+=1;hit=true;if(first<0)first=ti;}
        if(!hit)ok=false;
      });
      if(!ok)return;
      var snippet="";
      if(first>-1){ var st=Math.max(0,first-42); snippet=(st>0?"……":"")+String(n.text||"").slice(st,first+84)+"……"; }
      _base.push({a:n,score:score,snippet:snippet,sec:null});
    });
    var _tools=(w.SITE&&w.SITE.tools)||[];
    _tools.forEach(function(n){
      var score=0, ok=true;
      var title=String(n.title||"").toLowerCase(), stand=String(n.stand||"").toLowerCase(), text=String(n.text||"").toLowerCase();
      keys.forEach(function(k){
        var hit=false;
        if(title.indexOf(k)>-1){score+=10;hit=true;}
        if(stand.indexOf(k)>-1){score+=3;hit=true;}
        if(text.indexOf(k)>-1){score+=1;hit=true;}
        if(!hit)ok=false;
      });
      if(!ok)return;
      _base.push({a:n,score:score,snippet:"",sec:null});
    });
    return _base.sort(function(x,y){return y.score-x.score;});
  };
  var sel=0;
  var EXAMPLES=["平台","身份","户口","核验"];
  var renderResults=function(q){
    var keys=q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if(!keys.length){
      sel=0;
      sResults.innerHTML='<p class="search-empty">输入关键词，检索全部 '+INDEX.length+' 篇札记。试试 '+EXAMPLES.map(function(wd){return '<button type="button" data-word="'+wd+'">'+wd+"</button>";}).join("、")+"。</p>";
      return;
    }
    var res=runSearch(q);

    // 正文补拉：分批进行。
    // 有关键词沾边的优先；这批补完仍无结果时，继续按顺序补下一批，直到全部补完。
    // 每批 8 篇；全部补完也只有 25 个很小的分片，且第二次访问即命中缓存。
    if(textReady&&w.SITE_TEXT_LEN){
      var _keys=String(q).trim().toLowerCase().split(/\s+/).filter(Boolean);
      var _soft=function(x){
        var m=(x.title+" "+(x.stand||"")+" "+(x.tags||[]).join(" ")).toLowerCase(), sc=0;
        _keys.forEach(function(k){ if(m.indexOf(k)>-1) sc+=2; });
        return sc;
      };
      var pool=INDEX.filter(function(x){
        return x.text===""&&x.slug&&w.SITE_TEXT_LEN[x.slug]&&!fullBudget.done[x.slug];
      }).map(function(x){return {s:x.slug,v:_soft(x)};});
      var positive=pool.filter(function(o){return o.v>0;}).sort(function(a,b){return b.v-a.v;});
      var rest=pool.filter(function(o){return o.v===0;});
      var steps=(res.length?positive:positive.concat(rest)).slice(0,8).map(function(o){return o.s;});
      if(steps.length){
        steps.forEach(function(k){fullBudget.done[k]=1;});
        loadFull(steps,function(){if(sInput&&sInput.value===q)renderResults(q);});
      }
    }

    if(!res.length){
      sel=0;
      var sg=[];for(var gi=0;gi<INDEX.length;gi++){if(INDEX[gi].type==="concept"){sg.push(String(INDEX[gi].title).replace(/^词条[：:]\s*/,""));}if(sg.length>=4)break;}
      sResults.innerHTML='<p class="search-empty">没有找到与「'+esc(q)+'」相关的内容。换个更短的关键词，或试试 '+sg.map(function(wd){return '<button type="button" data-word="'+esc(wd)+'">'+esc(wd)+'</button>';}).join("、")+'。也可以去 <a href="map.html">阅读地图</a>、<a href="tags.html">按学科找</a>。</p>';
      return;
    }
    sel=0;
    var ORD={article:0,concept:1,question:2,tool:3},NM={article:"文章",concept:"词条",question:"问题",tool:"工具"};
    var tp=function(x){return x.a.type==="concept"?"concept":(x.a.type==="question"?"question":(x.a.type==="tool"?"tool":"article"));};
    res.sort(function(x,y){var p1=ORD[tp(x)],p2=ORD[tp(y)];return p1!==p2?p1-p2:y.score-x.score;});
    var cnt={article:0,concept:0,question:0,tool:0};
    res.forEach(function(r){cnt[tp(r)]++;});
    var head="找到 "+res.length+" 条结果",bits=[];
    if(cnt.article)bits.push("文章 "+cnt.article);
    if(cnt.concept)bits.push("词条 "+cnt.concept);
    if(cnt.question)bits.push("问题 "+cnt.question);
    if(cnt.tool)bits.push("工具 "+cnt.tool);
    if(bits.length>1)head+=" · "+bits.join(" / ");
    var html='<p class="search-count">'+head+"</p>",last=null,idx=0;
    res.forEach(function(r){
      var t=tp(r);
      if(t!==last){html+='<p class="sr-group">'+NM[t]+'</p>';last=t;}
      html+='<a class="sr-item'+(idx===sel?" sel":"")+'" href="'+r.a.url+(r.sec?"#"+r.sec[1]:"")+'">'
        +'<p class="kicker"><span class="cat">'+esc(r.a.type==="concept"?"词条":(r.a.type==="question"?"问题":(r.a.type==="tool"?"工具":r.a.cat)))+'</span>'+(r.a.date?'<span class="dot">·</span><span class="num">'+r.a.date+'</span>':'')+"</p>"
        +"<h3>"+hl(r.a.title,keys)+(r.sec?'<span class="sn-sec">'+esc(r.sec[2])+'</span>':"")+"</h3>"
        +(r.snippet?'<p class="snippet">'+hl(r.snippet,keys)+"</p>":"")
        +"</a>";
      idx++;
    });
    sResults.innerHTML=html;
  };
  var openSearch=function(){
    overlay.classList.add("open");
    d.body.style.overflow="hidden";
    sInput.value="";
    renderResults("");
    ensureText(); ensureExtra();
    setTimeout(function(){sInput.focus();},0);
  };
  var closeSearch=function(){
    overlay.classList.remove("open");
    d.body.style.overflow="";
    var t=$("#search-open");
    if(t&&t.focus)try{t.focus({preventScroll:true});}catch(e){t.focus();}
  };
  $$(".js-search-open").forEach(function(so){
    ["mouseenter","touchstart","focus"].forEach(function(ev){so.addEventListener(ev,ensureText,{passive:true});});
    so.addEventListener("click",function(e){ if(e&&e.preventDefault) e.preventDefault(); openSearch(); });
  });
  overlay.addEventListener("click",function(e){if(e.target===overlay)closeSearch();});
  d.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&overlay.classList.contains("open")){closeSearch();return;}
    if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="k"){
      e.preventDefault();
      if(overlay.classList.contains("open"))closeSearch();else openSearch();
      return;
    }
    var tag=((e.target&&e.target.tagName)||"").toLowerCase();
    if(!overlay.classList.contains("open")&&e.key==="/"&&tag!=="input"&&tag!=="textarea"){
      e.preventDefault();openSearch();
    }
  });
  sInput.addEventListener("input",function(){renderResults(sInput.value);});
  sInput.addEventListener("keydown",function(e){
    var els=sResults.querySelectorAll(".sr-item");
    if(!overlay.classList.contains("open")){
      var tg=(e.target&&e.target.tagName||"").toLowerCase();
      var typing=tg==="input"||tg==="textarea"||(e.target&&e.target.isContentEditable);
      if(e.key==="/"&&!typing){e.preventDefault();openSearch();return;}
      if(!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){
        if(e.key==="j"){var nxA=d.querySelector("a.next");if(nxA){location.href=nxA.getAttribute("href");}return;}
        if(e.key==="k"){var as=d.querySelectorAll("a"),pvA=null;
          for(var qi=0;qi<as.length;qi++){if((as[qi].textContent||"").replace(/\s+/g,"").indexOf("上一篇")===0){pvA=as[qi];break;}}
          if(pvA){location.href=pvA.getAttribute("href");}return;}
      }
    }
    if(e.key==="ArrowDown"&&els.length){e.preventDefault();sel=Math.min(sel+1,els.length-1);}
    else if(e.key==="ArrowUp"&&els.length){e.preventDefault();sel=Math.max(sel-1,0);}
    else if(e.key==="Enter"&&els.length){e.preventDefault();els[sel].click();return;}
    else return;
    els.forEach(function(el,i){el.classList.toggle("sel",i===sel);});
    if(els[sel])els[sel].scrollIntoView({block:"nearest"});
  });
  sResults.addEventListener("click",function(e){
    var wd=e.target.closest("[data-word]");
    if(wd){sInput.value=wd.dataset.word;renderResults(sInput.value);sInput.focus();return;}
    if(e.target.closest(".sr-item"))closeSearch();
  });
}

/* ---------- 阅读进度记忆（回到上次位置） ---------- */
if(d.body.dataset.page==="article"){
  var slugP=d.body.dataset.slug;
  var savedP=null;
  try{savedP=(JSON.parse(localStorage.getItem("rwzj_progress")||"{}"))[slugP]||null;}catch(e){}
  var resumeBar=null;
  if(savedP&&savedP.pct>0.05&&savedP.pct<0.95){
    resumeBar=d.createElement("div");
    resumeBar.className="resume";
    resumeBar.setAttribute("role","status");
    resumeBar.innerHTML='<span>上次读到 '+Math.round(savedP.pct*100)+'%</span><button type="button" id="resume-go">回到上次位置</button><button type="button" id="resume-x" aria-label="忽略">×</button>';
    d.body.appendChild(resumeBar);
    $("#resume-go").addEventListener("click",function(){
      var h=d.documentElement;var max=h.scrollHeight-w.innerHeight;
      if(w.scrollTo)w.scrollTo({top:max*savedP.pct,behavior:"smooth"});
      resumeBar.remove();resumeBar=null;
    });
    $("#resume-x").addEventListener("click",function(){if(resumeBar){resumeBar.remove();resumeBar=null;}});
  }
  var lastSave=0;
  var saveProgress=function(){
    var nowT=Date.now();
    if(nowT-lastSave<600)return;
    lastSave=nowT;
    var h=d.documentElement;var max=h.scrollHeight-w.innerHeight;
    if(max<=0)return;
    var pct=Math.min(1,Math.max(0,(h.scrollTop||d.body.scrollTop)/max));
    try{
      var all=JSON.parse(localStorage.getItem("rwzj_progress")||"{}");
      all[slugP]={pct:Math.round(pct*1000)/1000,t:nowT};
      var ks=Object.keys(all);
      if(ks.length>30){ks.sort(function(a,b){return all[a].t-all[b].t;});delete all[ks[0]];}
      localStorage.setItem("rwzj_progress",JSON.stringify(all));
    }catch(e){}
  };
  w.addEventListener("scroll",saveProgress,{passive:true});
}

/* ---------- 目录跟随 + 顶部阅读进度线 ---------- */
(function(){
  if(d.body.dataset.page!=="article")return;
  var heads=[].slice.call(d.querySelectorAll('.body h2[id^="sec-"]'));
  if(heads.length<2)return;
  var links=[].slice.call(d.querySelectorAll('.toc a[href^="#sec-"], details.toc-m a[href^="#sec-"]'));
  if(!links.length)return;

  var bar=$("#progress");
  if(!bar){
    bar=d.createElement("div"); bar.className="read-bar";
    bar.setAttribute("aria-hidden","true"); d.body.appendChild(bar);
  }

  var ticking=false, lastId="";
  var upd=function(){
    ticking=false;
    var h=d.documentElement;
    var max=h.scrollHeight-w.innerHeight; if(max<=0)max=1;
    var y=w.scrollY||h.scrollTop||0;
    var pct=Math.min(1,Math.max(0,y/max));
    if(bar.classList.contains("read-bar"))bar.style.transform="scaleX("+pct.toFixed(4)+")";
    else bar.style.width=(pct*100).toFixed(2)+"%";

    var line=y+130, cur=heads[0];
    for(var i=0;i<heads.length;i++){
      if(heads[i].getBoundingClientRect().top+y<=line)cur=heads[i];
    }
    d.documentElement.setAttribute("data-sec",cur.id);
    if(cur.id===lastId)return;
    lastId=cur.id;
    links.forEach(function(a){
      var on=a.getAttribute("href")==="#"+cur.id;
      a.classList.toggle("on",on);
      if(on)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current");
    });
    var sheet=d.querySelectorAll(".toc-sheet a");
    for(var si=0;si<sheet.length;si++){
      sheet[si].classList.toggle("on",sheet[si].getAttribute("href")==="#"+cur.id);
    }
  };
  var onScroll=function(){if(!ticking){ticking=true;if(w.requestAnimationFrame)w.requestAnimationFrame(upd);else upd();}};
  w.addEventListener("scroll",onScroll,{passive:true});
  w.addEventListener("resize",onScroll);
  upd();
})();

/* ---------- 窄屏浮动目录 ---------- */
(function(){
  if(d.body.dataset.page!=="article")return;
  var heads=[].slice.call(d.querySelectorAll('.body h2[id^="sec-"]'));
  if(heads.length<2)return;

  var panel=d.createElement("nav");
  panel.className="toc-sheet"; panel.id="toc-sheet";
  panel.setAttribute("aria-label","文章目录"); panel.hidden=true;
  var back=d.createElement("div"); back.className="toc-back"; back.hidden=true;
  var btn=d.createElement("button");
  btn.type="button"; btn.className="toc-fab"; btn.id="toc-fab";
  btn.setAttribute("aria-label","打开目录"); btn.setAttribute("aria-expanded","false");
  btn.textContent="目";

  var items=heads.map(function(h){
    var c=h.cloneNode(true);
    var as=c.querySelectorAll("a");
    for(var i=0;i<as.length;i++){if(as[i].parentNode)as[i].parentNode.removeChild(as[i]);}
    var no=c.querySelector(".no"), num=no?(no.textContent||"").trim():"";
    if(no&&no.parentNode)no.parentNode.removeChild(no);
    var t=(c.textContent||"").replace(/\s+/g," ").trim();
    var a=d.createElement("a");
    a.href="#"+h.id; a.textContent=(num?num+"\u3000":"")+t;
    panel.appendChild(a); return a;
  });
  d.body.appendChild(back); d.body.appendChild(panel); d.body.appendChild(btn);

  var open=false;
  var setOpen=function(v){
    open=v;
    btn.setAttribute("aria-expanded",v?"true":"false");
    btn.setAttribute("aria-label",v?"关闭目录":"打开目录");
    panel.hidden=!v; back.hidden=!v;
    if(v){
      sync();
      var cur=panel.querySelector("a.on")||panel.querySelector("a");
      if(cur&&cur.focus)cur.focus();
    }
  };
  btn.addEventListener("click",function(){setOpen(!open);});
  back.addEventListener("click",function(){setOpen(false);});
  panel.addEventListener("click",function(e){
    var a=e.target&&e.target.closest?e.target.closest("a"):null;
    if(a)setOpen(false);
  });
  d.addEventListener("keydown",function(e){if(e.key==="Escape"&&open)setOpen(false);});

  /* 读高亮模块写入的 data-sec，避免两次 rAF 抢跑 */
  var sync=function(){
    var id=d.documentElement.getAttribute("data-sec")||"";
    var href=id?"#"+id:"";
    items.forEach(function(a){a.classList.toggle("on",a.getAttribute("href")===href);});
  };
  sync();

  /* 手机上点完目录项，把折叠面板收起来，免得挡住正文 */
  var mlinks=d.querySelectorAll("details.toc-m a");
  for(var k=0;k<mlinks.length;k++){
    mlinks[k].addEventListener("click",function(){
      var box=this.parentNode;
      while(box&&box.tagName!=="DETAILS")box=box.parentNode;
      if(box)box.open=false;
    });
  }
})();

/* ---------- 阅读历史 ---------- */
(function(){
  function loadH(){try{return JSON.parse(localStorage.getItem("rwzj_history")||"[]");}catch(e){return[];}}
  function saveH(a){try{localStorage.setItem("rwzj_history",JSON.stringify(a));}catch(e){}}
  if(d.body.dataset.page==="article"){
    var list=loadH();
    list.unshift({slug:d.body.dataset.slug,t:Date.now()});
    var seen={},out=[];
    list.forEach(function(x){if(x&&x.slug&&!seen[x.slug]&&out.length<20){seen[x.slug]=1;out.push(x);}});
    saveH(out);
  }
  var histPage=$("#history-list");
  if(histPage){
    var bySlug={};
    ((w.SITE?SITE.articles:[]).concat((w.SITE&&SITE.essays)||[])).forEach(function(x){bySlug[x.slug]=x;});
    var fmtH=function(t){
      var dt=new Date(t);
      var p=function(x){return (x<10?"0":"")+x;};
      return dt.getFullYear()+"."+p(dt.getMonth()+1)+"."+p(dt.getDate())+" "+p(dt.getHours())+":"+p(dt.getMinutes());
    };
    var renderH=function(){
      var list=loadH();
      if(!list.length){
        histPage.innerHTML='<p class="empty-note">还没有阅读记录。<br>打开任意一篇文章开始，它会自动出现在这里。</p>';
        return;
      }
      histPage.innerHTML=list.map(function(x){
        var a=bySlug[x.slug];
        if(!a)return"";
        return '<div class="fav-row"><img class="fav-thumb" src="'+ROOT+(a.cover||"")+'" alt="" loading="lazy"><div><a class="t" href="'+ROOT+a.url+'">'+esc(a.title)+'</a><p class="fav-meta num">读过 · '+fmtH(x.t)+'</p></div><a class="tool-btn" href="'+ROOT+a.url+'">再读</a></div>';
      }).join("");
    };
    renderH();
    var clr=$("#history-clear");
    if(clr)clr.addEventListener("click",function(){saveH([]);renderH();toast("已清空阅读记录");});
  }
})();

/* ---------- 收藏导出 / 导入 ---------- */
var exBtn=$("#fav-export");
if(exBtn){
  exBtn.addEventListener("click",function(){
    var data={site:"人文札记",type:"favorites",exported:new Date().toISOString().slice(0,10),items:favs()};
    var blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
    var a=d.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download="人文札记-收藏.json";
    d.body.appendChild(a);a.click();d.body.removeChild(a);
    setTimeout(function(){try{URL.revokeObjectURL(a.href);}catch(e){}},4000);
    toast("已导出收藏");
  });
  var imBtn=$("#fav-import"),imFile=$("#fav-import-file");
  imBtn.addEventListener("click",function(){imFile.click();});
  imFile.addEventListener("change",function(){
    var f=imFile.files&&imFile.files[0];
    if(!f)return;
    var rd=new FileReader();
    rd.onload=function(){
      try{
        var j=JSON.parse(rd.result);
        var items=Array.isArray(j)?j:j.items;
        if(!Array.isArray(items))throw new Error("bad");
        var valid={};
        ((w.SITE?SITE.articles:[]).concat((w.SITE&&SITE.essays)||[])).forEach(function(x){valid[x.slug]=1;});
        var ok=items.filter(function(s){return valid[s];});
        setFavs(ok);
        renderFavs();
        toast("已导入 "+ok.length+" 篇收藏");
      }catch(e){toast("导入失败：文件格式不对");}
      imFile.value="";
    };
    rd.readAsText(f);
  });
}
/* ---------- 站点日期（由 data.js 的 generated 自动渲染，避免忘记手改） ---------- */
(function(){
  var g=(w.SITE&&SITE.generated)||"";
  var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(g);
  if(!m)return;
  var CN=["〇","一","二","三","四","五","六","七","八","九"];
  var c2=function(v){return String(v).split("").map(function(ch){return CN[+ch];}).join("");};
  var y=+m[1],mo=+m[2],dy=+m[3];
  var d2=new Date(y,mo-1,dy);
  var wk="日一二三四五六".charAt(d2.getDay());
  var cnNum=function(n){if(n<10)return CN[n];if(n===10)return "十";if(n<20)return "十"+CN[n-10];var t2=Math.floor(n/10);return CN[t2]+"十"+(n%10?CN[n%10]:"");};
  var text="二〇"+c2(y%100)+"年"+cnNum(mo)+"月"+cnNum(dy)+"日 · 星期"+wk;
  var els=d.querySelectorAll("[data-site-date]");
  for(var i=0;i<els.length;i++)els[i].textContent=text;
})();

/* ---------- 小节锚点 + 打印用原文地址 ---------- */
(function(){
  var body=d.querySelector(".body");
  if(!body)return;
  var hs=body.querySelectorAll("h2[id]");
  for(var i=0;i<hs.length;i++)(function(h){
    var a=d.createElement("a");
    a.className="h-anchor";a.href="#"+h.id;a.textContent="#";a.setAttribute("aria-hidden","true");a.tabIndex=-1;
    a.setAttribute("aria-label","这一节的链接");
    a.addEventListener("click",function(){copyText(location.origin+location.pathname+"#"+h.id,"本节链接已复制");});
    h.insertBefore(a,h.firstChild);
  })(hs[i]);
  var ps=d.createElement("p");
  ps.className="print-only";
  ps.textContent="原文链接："+location.origin+location.pathname+(d.title?"　｜　"+(d.title||""):"");
  body.appendChild(ps);
})();



/* ---------- 首页公告：展开/收起，并记住状态 ---------- */
var noticeBtn=$("#notice-toggle");
if(noticeBtn){
  var nBody=$("#notice-body"),NKEY="rwzj_notice_open";
  var setOpen=function(open){
    if(nBody)nBody.hidden=!open;
    noticeBtn.setAttribute("aria-expanded",open?"true":"false");
    var ar=noticeBtn.querySelector(".notice-arrow");
    if(ar)ar.textContent=open?"－":"＋";
    try{localStorage.setItem(NKEY,open?"1":"0");}catch(e){}
  };
  var initOpen=false;
  try{initOpen=localStorage.getItem(NKEY)==="1";}catch(e){}
  setOpen(initOpen);
  noticeBtn.addEventListener("click",function(){ setOpen(!!(nBody&&nBody.hidden)); });
}
/* ---------- PWA：离线缓存 ---------- */
try{
  if("serviceWorker" in navigator && location.protocol==="https:"){
    var swPath="/renwen-zhaji/sw.js";
    navigator.serviceWorker.register(swPath).then(function(){
          navigator.serviceWorker.addEventListener("controllerchange",function(){
            if(!navigator.serviceWorker.controller)return;
            if(document.getElementById("sw-bar"))return;
            var bar=document.createElement("div");
            bar.id="sw-bar";bar.className="sw-bar";
            bar.innerHTML='<span>本站已更新</span><button type="button">刷新查看</button>';
            bar.querySelector("button").addEventListener("click",function(){location.reload();});
            document.body.appendChild(bar);
          });
        }).catch(function(){});
  }
}catch(e){}

/* ---------- 订阅页：feed 地址 ---------- */
var fc=$("#feed-copy");
function feedUrl(){return location.href.replace(/[^\/]*$/,"")+"rss.xml";}
try{
if(fc){
  fc.addEventListener("click",function(){var u=feedUrl();copyText(u,"订阅地址已复制，粘到阅读器里即可",function(t){showCopyBox(fc,t,"订阅地址");});});
  var fu=$("#feed-url");if(fu)fu.textContent=feedUrl();
  var fi=$("#feed-inoreader"),ff=$("#feed-feedly");
  if(fi)fi.href="https://www.inoreader.com/?add_feed="+encodeURIComponent(feedUrl());
  if(ff)ff.href="https://feedly.com/i/subscription/feed/"+encodeURIComponent(feedUrl());
}
}catch(e){}

/* ---------- 回到顶部（仅文章页） ---------- */
(function(){
  try{
    if(document.body.getAttribute("data-page")!=="article")return;
    var b=document.createElement("button");
    b.type="button";b.className="to-top";b.setAttribute("aria-label","回到顶部");b.textContent="↑";b.hidden=true;
    b.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"});});
    document.body.appendChild(b);
    var on=function(){b.hidden=window.scrollY<900;};
    window.addEventListener("scroll",on,{passive:true});on();
  }catch(e){}
})();

/* ---------- 提示条：微信内置浏览器 / 加到桌面 ---------- */
(function(){
  var KEY="rwzj_tip_seen";
  var seen=(function(){try{return localStorage.getItem(KEY)||"";}catch(e){return "";}})();
  var ua=navigator.userAgent||"";
  var bar=null;
  function makeBar(html,btnText,onGo){
    if(bar) return bar;
    bar=document.createElement("div");
    bar.className="tipbar";
    bar.setAttribute("role","status");
    bar.innerHTML="<p>"+html+"</p>";
    if(btnText){
      var b=document.createElement("button");b.className="go";b.textContent=btnText;
      b.addEventListener("click",function(){try{onGo&&onGo();}catch(e){}bar.parentNode&&bar.parentNode.removeChild(bar);});
      bar.appendChild(b);
    }
    var c=document.createElement("button");c.className="close";c.setAttribute("aria-label","关闭");c.textContent="\u00d7";
    c.addEventListener("click",function(){try{localStorage.setItem(KEY,"1");}catch(e){}bar.parentNode&&bar.parentNode.removeChild(bar);});
    bar.appendChild(c);
    document.body.appendChild(bar);
    return bar;
  }
  var standalone=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  if(/MicroMessenger/i.test(ua)){
    if(seen!=="wechat"){
      var b=makeBar("在浏览器中打开，字号、收藏、夜间模式都能用","知道了",function(){try{localStorage.setItem(KEY,"wechat");}catch(e){}});
    }
    return;
  }
  var deferred=null;
  window.addEventListener("beforeinstallprompt",function(e){
    e.preventDefault();deferred=e;
    if(seen!=="install"){
      makeBar("把《人文札记》加到桌面，断网也能读","添加",function(){
        try{localStorage.setItem(KEY,"install");}catch(e){}
        if(deferred){deferred.prompt();deferred=null;}
      });
    }
  });
  var isIOS=/iPad|iPhone|iPod/.test(ua)&&!window.MSStream;
  if(isIOS&&!standalone&&seen!=="ios"){
    var shown=false;
    window.addEventListener("scroll",function(){
      if(shown||window.scrollY<800)return;shown=true;
      makeBar("点下方「分享」\u2192「添加到主屏幕」，以后像 App 一样打开","知道了",function(){try{localStorage.setItem(KEY,"ios");}catch(e){}});
    },{passive:true});
  }
})();

/* ---------- 首页：接着上次读 ---------- */
(function(){
  var box=document.getElementById("resume-home");
  if(!box)return;
  try{
    var h=JSON.parse(localStorage.getItem("rwzj_history")||"[]");
    if(!h||!h.length)return;
    var slug=h[0].slug;
    try{ /* 优先挑一篇没读完的，读完的往后排 */
      var pr0=JSON.parse(localStorage.getItem("rwzj_progress")||"{}");
      for(var hi=0;hi<h.length;hi++){
        var s2=h[hi].slug, q=pr0[s2];
        if(q&&q.pct>0.02&&q.pct<0.95){slug=s2;break;}
      }
    }catch(e){}
    var nodes=[].slice.call(document.querySelectorAll('a[href="'+slug+'.html"]'));
    var a=nodes.filter(function(x){return x.classList.contains("title-link");})[0]
          || nodes.filter(function(x){return !x.classList.contains("resume-card");})[0];
    if(!a)return;
    var t=a.querySelector("h3")||a;
    var p={}; try{p=(JSON.parse(localStorage.getItem("rwzj_progress")||"{}")[slug])||{};}catch(e){}
    var pct=p.pct?Math.round(p.pct*100):0;
    var link=document.createElement("a"); link.className="resume-card"; link.href=slug+".html";
    var k=document.createElement("span"); k.className="kicker"; k.textContent="接着上次读";
    var st=document.createElement("strong"); st.textContent=(t.textContent||"").trim();
    var m=document.createElement("span"); m.className="meta"; m.textContent=pct?("已读 "+pct+"%"):"";
    var g=document.createElement("span"); g.className="go"; g.textContent="继续 →";
    link.appendChild(k);link.appendChild(st);link.appendChild(m);link.appendChild(g);
    box.appendChild(link); box.hidden=false;
  }catch(e){}
})();


/* ---------- 窄屏导航：滚动到尽头隐藏右侧渐隐 ---------- */
(function(){
  var bar=document.querySelector(".site-head .bar");
  var nav=bar&&bar.querySelector("nav");
  if(!nav)return;
  var upd=function(){
    var end=nav.scrollLeft+nav.clientWidth>=nav.scrollWidth-2;
    bar.classList.toggle("nav-end", end);
  };
  nav.addEventListener("scroll",upd,{passive:true});
  window.addEventListener("resize",upd);
  upd();
})();


/* ---------- 折叠导航（窄屏「目录」按钮） ---------- */
(function(){
  var btn=document.getElementById("nav-open");
  var nav=document.getElementById("nav");
  if(!btn||!nav)return;
  var setOpen=function(open){
    nav.classList.toggle("open",open);
    btn.setAttribute("aria-expanded",open?"true":"false");
    btn.setAttribute("aria-label",open?"收起目录":"打开目录");
  };
  btn.addEventListener("click",function(e){
    e.stopPropagation();
    setOpen(!nav.classList.contains("open"));
  });
  document.addEventListener("click",function(e){
    if(!nav.classList.contains("open"))return;
    if(nav.contains(e.target)||btn.contains(e.target))return;
    setOpen(false);
  });
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&nav.classList.contains("open")){setOpen(false);btn.focus();}
  });
  nav.addEventListener("click",function(e){
    if(e.target.closest("a"))setOpen(false);
  });
  window.addEventListener("resize",function(){
    if(window.innerWidth>760&&nav.classList.contains("open"))setOpen(false);
  });
})();

})();

/* ---------- 极简阅读计数：不记 IP、不记 UA、不种 cookie ---------- */
(function(){
  if(!document.querySelector(".art-head")) return;
  var slug=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");
  if(!/^[a-z0-9-]{1,40}$/.test(slug)) return;
  var K="rwzj_hit_"+slug;
  try{ if(sessionStorage.getItem(K)) return; sessionStorage.setItem(K,"1"); }catch(e){}
  try{ fetch("/api/hit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug:slug}),keepalive:true}).catch(function(){}); }catch(e){}
})();
(function(){
    try{
    var q=new URLSearchParams(location.search).get("q");
    if(!q) return;
    var o=document.getElementById("search-overlay");
    var i=document.getElementById("search-input");
    if(!o||!i) return;
    o.classList.add("open");
    document.body.style.overflow="hidden";
    i.value=q;
    i.dispatchEvent(new Event("input"));
    i.focus();
  }catch(e){}
})();

/* ---------- 脚注悬浮预览 ---------- */
(function(){
  if(!document.querySelector(".fn"))return;
  var tip=null,cur=null,hideT=null;
  var noHover=window.matchMedia&&window.matchMedia("(hover:none)").matches;
  function es(v){return String(v).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function kill(){if(tip&&tip.parentNode)tip.parentNode.removeChild(tip);tip=null;cur=null;}
  function noteOf(id){
    var li=document.getElementById(id);
    if(!li)return "";
    var c=li.cloneNode(true),b=c.querySelector(".fn-back");
    if(b&&b.parentNode)b.parentNode.removeChild(b);
    return (c.textContent||"").replace(/^\s*〔\d+〕\s*/,"").replace(/\s+/g," ").trim();
  }
  var shownAt=0;
  function place(a){
    if(!tip)return;
    var r=a.getBoundingClientRect();
    var W=Math.min(400,window.innerWidth-28);
    tip.style.width=W+"px";
    var left=r.left+window.scrollX;
    if(left+W>window.innerWidth-14)left=Math.max(14,window.innerWidth-W-14);
    tip.style.left=left+"px";
    tip.style.top=(r.bottom+window.scrollY+9)+"px";
    var h=tip.offsetHeight;
    if(r.bottom+h+18>window.innerHeight&&r.top-h-9>0){
      tip.style.top=(r.top+window.scrollY-h-9)+"px";
    }
  }
  function show(a){
    var href=a.getAttribute("href")||"";
    if(href.charAt(0)!=="#")return;
    var txt=noteOf(href.slice(1));
    if(!txt)return;
    kill();
    tip=document.createElement("div");
    tip.className="fn-tip";
    tip.setAttribute("role","note");
    tip.innerHTML='<b class="fn-tip-n">'+es(a.textContent)+'</b>'+es(txt);
    document.body.appendChild(tip);
    cur=a;
    place(a);
    shownAt=Date.now();
    tip.addEventListener("mouseenter",function(){clearTimeout(hideT);});
    tip.addEventListener("mouseleave",function(){hideT=setTimeout(kill,200);});
  }
  Array.prototype.forEach.call(document.querySelectorAll('.fn a[href^="#fn"]'),function(a){
    if(!noHover){
      a.addEventListener("mouseenter",function(){clearTimeout(hideT);show(a);});
      a.addEventListener("mouseleave",function(){hideT=setTimeout(kill,200);});
      a.addEventListener("focus",function(){clearTimeout(hideT);show(a);});
      a.addEventListener("blur",function(){hideT=setTimeout(kill,200);});
    }else{
      a.addEventListener("click",function(ev){
        if(cur===a){kill();return;}
        ev.preventDefault();show(a);
      });
    }
  });
  window.addEventListener("scroll",function(){
    if(!tip)return;
    if(Date.now()-shownAt<350)return;              /* 忽略展开瞬间的滚动 */
    var r=cur.getBoundingClientRect();
    if(r.bottom<0||r.top>window.innerHeight){kill();return;}
    place(cur);
  },{passive:true});
  window.addEventListener("resize",function(){if(tip)kill();});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"||e.keyCode===27)kill();});
  document.addEventListener("click",function(e){
    if(!tip)return;
    if(tip.contains(e.target))return;
    if(e.target.closest&&e.target.closest(".fn"))return;
    kill();
  });
})();

/* ---------- 打印 / 导出 PDF + 选中文字引用 ---------- */
(function(){
  var body=document.body;
  function toast2(msg){
    var t=document.getElementById("toast");
    if(!t)return;
    t.textContent=msg;t.classList.add("show");
    clearTimeout(t.__t);
    t.__t=setTimeout(function(){t.classList.remove("show");},2200);
  }
  function copy2(text,okMsg){
    var done=function(){toast2(okMsg||"已复制");};
    var fail=function(){
      var ta=document.createElement("textarea");
      ta.value=text;document.body.appendChild(ta);ta.select();
      var ok=false;try{ok=document.execCommand("copy");}catch(e){}
      document.body.removeChild(ta);
      toast2(ok?(okMsg||"已复制"):"复制失败，请手动选择");
    };
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done,fail);
    }else fail();
  }

  /* 打印按钮 */
  var pb=document.getElementById("print-btn");
  if(pb){
    pb.addEventListener("click",function(){
      try{window.print();}catch(e){toast2("此浏览器不支持打印");}
    });
  }

  /* 选中文字 → 引用这一段（仅文章页） */
  if(body.getAttribute("data-page")!=="article")return;
  var bodyEl=document.querySelector(".body");
  if(!bodyEl)return;
  var btn=null,tmr=null,lastTxt="",lastSec=null;

  function kill(){
    if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);
    btn=null;
  }
  /* 章节标题是段落的兄弟节点，不是父节点：
     取选区起点之前、文档顺序上最后一个 h2[id^=sec-] */
  function secOf(range){
    var hs=document.querySelectorAll(".body h2[id^='sec-']");
    var found=null;
    for(var i=0;i<hs.length;i++){
      var h=hs[i];
      try{
        if(h.compareDocumentPosition(range.startContainer)&Node.DOCUMENT_POSITION_FOLLOWING)found=h;
      }catch(e){}
    }
    if(!found)return {id:"",label:""};
    /* 标题里含定位锚点 <a>#</a> 与编号 <span class="no">，要分开处理 */
    var clone=found.cloneNode(true);
    var links=clone.querySelectorAll("a");
    for(var j=0;j<links.length;j++){links[j].parentNode.removeChild(links[j]);}
    var noEl=clone.querySelector(".no");
    var num=noEl?(noEl.textContent||"").replace(/\s+/g,"").trim():"";
    if(noEl&&noEl.parentNode)noEl.parentNode.removeChild(noEl);
    var title=(clone.textContent||"").replace(/\s+/g," ").trim();
    var label=num?(num+"\u3000"+title):title;
    return {id:found.id,label:label};
  }
  function showTip(sel){
    var txt=String(sel).replace(/\s+/g," ").trim();
    if(txt.length<8){kill();return;}
    var r=null;
    try{r=sel.getRangeAt(0).getBoundingClientRect();}catch(e){}
    if(!r||(!r.width&&!r.height)){kill();return;}
    lastTxt=txt;
    lastSec=null;
    try{lastSec=secOf(sel.getRangeAt(0));}catch(e){}
    if(!btn){
      btn=document.createElement("button");
      btn.type="button";
      btn.className="sel-quote";
      btn.textContent="引用这段";
      document.body.appendChild(btn);
      btn.addEventListener("mousedown",function(e){e.preventDefault();});
      btn.addEventListener("click",function(){
        var slug=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");
        var a=null;
        var pool=((window.SITE&&SITE.articles)||[]).concat((window.SITE&&SITE.essays)||[]);
        pool.forEach(function(x){if(x.slug===slug)a=x;});
        var title=a?a.title:(document.title||"").replace(/ · .*$/,"");
        var sec=lastSec||{id:"",label:""};
        var url=location.origin+location.pathname+(sec.id?"#"+sec.id:"");
        var q="\u201c"+lastTxt+"\u201d\n\u2014\u2014\u300a"+title+"\u300b"
              +(sec.label?"\uff0c"+sec.label:"")+"\uff0c\u6d1b\u5b89\uff0c\u4eba\u6587\u672d\u8bb0\n"+url;
        copy2(q,"已复制引用");
        kill();
      });
    }
    btn.style.top=Math.max(4,r.top+window.scrollY-40)+"px";
    var left=r.left+window.scrollX+Math.max(0,r.width/2-46);
    left=Math.min(Math.max(8,left),window.innerWidth-120);
    btn.style.left=left+"px";
  }
  function check(){
    var sel=window.getSelection?window.getSelection():null;
    if(!sel||sel.isCollapsed||!sel.rangeCount){kill();return;}
    var n=sel.anchorNode;
    if(!n||!bodyEl.contains(n)){kill();return;}
    showTip(sel);
  }
  document.addEventListener("selectionchange",function(){
    clearTimeout(tmr);tmr=setTimeout(check,220);
  });
  document.addEventListener("mouseup",function(e){
    if(btn&&btn.contains(e.target))return;
    clearTimeout(tmr);tmr=setTimeout(check,10);
  });
  window.addEventListener("scroll",function(){if(btn)kill();},{passive:true});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")kill();});
})();


/* ---------- 阅读条 / 本节链接 / 随便看一篇 ---------- */
(function(){
  var d=document,w=window;
  var toastEl=null;
  function toast(msg){
    if(!toastEl){toastEl=d.createElement("div");toastEl.id="rw-toast";d.body.appendChild(toastEl);}
    toastEl.textContent=msg;toastEl.classList.add("on");
    setTimeout(function(){toastEl.classList.remove("on");},1500);
  }
  if(d.body.dataset.page==="article"){
    var hs=d.querySelectorAll('h2.sec-h[id^="sec-"]');
    for(var i2=0;i2<hs.length;i2++){
      (function(h2){
        var a=d.createElement("a");
        a.className="sec-link";a.href="#"+h2.id;a.textContent="#";
        a.setAttribute("aria-label","本节链接");
        a.addEventListener("click",function(e){
          e.preventDefault();
          var u=location.origin+location.pathname+"#"+h2.id;
          if(navigator.clipboard&&navigator.clipboard.writeText){
            navigator.clipboard.writeText(u).then(function(){toast("本节链接已复制");},
              function(){location.hash=h2.id;toast("已定位到本节");});
          }else{location.hash=h2.id;toast("已定位到本节");}
        });
        h2.appendChild(a);
      })(hs[i2]);
    }
  }
  var rnd=d.getElementById("random-post");
  if(rnd)rnd.addEventListener("click",function(){
    var arr=(w.SITE&&w.SITE.articles)||[];
    if(!arr.length){return;}
    var a=arr[Math.floor(Math.random()*arr.length)];
    location.href=a.url||(a.slug+".html");
  });
})();

/* ---------- 阅读设置浮层（字号/行距/主题） ---------- */
(function(){
  try{
    if(document.body.getAttribute("data-page")!=="article")return;
    function curLh(){var v=parseInt(document.documentElement.dataset.lh||"0",10);return isNaN(v)?0:v;}
    function setLh(v){ if(v==="0")delete document.documentElement.dataset.lh; else document.documentElement.dataset.lh=v; try{localStorage.setItem("rwzj_lh",v);}catch(e){} sync(); }
    function setTheme(t){
      if(t==="auto"){ try{localStorage.removeItem("rwzj_theme");}catch(e){}
        var mq=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)");
        t=(mq&&mq.matches)?"dark":"light";
      } else { try{localStorage.setItem("rwzj_theme",t);}catch(e){} }
      document.documentElement.setAttribute("data-theme",t);
      var mm=document.getElementById("meta-theme"); if(mm)mm.setAttribute("content",t==="dark"?"#131217":"#F6F4EF");
      sync();
    }
    var fab=document.createElement("button"); fab.type="button"; fab.className="read-fab"; fab.setAttribute("aria-label","阅读设置"); fab.textContent="Aa 阅读";
    var pop=document.createElement("div"); pop.className="read-pop"; pop.hidden=true; pop.setAttribute("role","dialog"); pop.setAttribute("aria-label","阅读设置");
    pop.innerHTML='<div class="read-row"><span class="lab">字号</span><span class="read-seg" data-g="fs"><button data-v="0">小</button><button data-v="1">标准</button><button data-v="2">大</button></span></div>'
      +'<div class="read-row"><span class="lab">行距</span><span class="read-seg" data-g="lh"><button data-v="1">紧凑</button><button data-v="0">标准</button><button data-v="2">宽松</button></span></div>'
      +'<div class="read-row"><span class="lab">主题</span><span class="read-seg" data-g="theme"><button data-v="light">浅色</button><button data-v="dark">深色</button><button data-v="auto">跟随</button></span></div>';
    document.body.appendChild(fab); document.body.appendChild(pop);
    function seg(g){return pop.querySelector('.read-seg[data-g="'+g+'"]');}
    function mark(g,v){var s=seg(g);if(!s)return;[].forEach.call(s.children,function(b){b.classList.toggle("on",b.getAttribute("data-v")===String(v));});}
    function sync(){ mark("fs", (typeof curFs==="function"?curFs():0)); mark("lh", curLh());
      var th="auto"; try{var sv=localStorage.getItem("rwzj_theme"); if(sv==="dark"||sv==="light")th=sv;}catch(e){} mark("theme",th); }
    seg("fs").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;setFs(b.getAttribute("data-v"));});
    seg("lh").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;setLh(b.getAttribute("data-v"));});
    seg("theme").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;setTheme(b.getAttribute("data-v"));});
    fab.addEventListener("click",function(){pop.hidden=!pop.hidden;});
    document.addEventListener("click",function(e){if(!pop.hidden&&!pop.contains(e.target)&&e.target!==fab)pop.hidden=true;});
    sync();
  }catch(e){}
})();

/* ===== 阅读增强：脚注预览 / 段落锚点 / 续读 ===== */
(function(){
  var d=document, w=window;
  if(!d.body || !d.body.classList.contains("art")) return;
  var slug=d.body.dataset.slug||"";

  /* ---------- 1. 脚注悬浮预览 ---------- */
  var pop=null;
  function getPop(){
    if(pop && pop.parentNode) return pop;
    pop=d.createElement("div");
    pop.className="fn-pop"; pop.hidden=true;
    pop.setAttribute("role","tooltip");
    d.body.appendChild(pop);
    return pop;
  }
  function fnText(id){
    var li=d.getElementById(id); if(!li) return "";
    var c=li.cloneNode(true);
    var b=c.querySelector(".fn-back"); if(b && b.parentNode) b.parentNode.removeChild(b);
    return (c.textContent||"").replace(/^\s*〔\d+〕\s*/,"").replace(/\s+/g," ").trim();
  }
  function showFn(a){
    var href=a.getAttribute("href")||"";
    if(href.charAt(0)!=="#" || href.charAt(1)!=="f") return;
    var t=fnText(href.slice(1)); if(!t) return;
    var p=getPop();
    p.classList.remove("term-view");
    p.textContent=t; p.hidden=false;
    var r=a.getBoundingClientRect(), pr=p.getBoundingClientRect();
    var left=r.left+r.width/2-pr.width/2;
    left=Math.max(10, Math.min(left, w.innerWidth-pr.width-10));
    var top=r.top-pr.height-8, above=top>=6;
    if(!above) top=r.bottom+8;
    p.setAttribute("data-side", above?"top":"bottom");
    p.style.left=left+"px";
    p.style.top=(top+(w.pageYOffset||0))+"px";
    var ax=Math.round(r.left+r.width/2-left);
    ax=Math.max(14,Math.min(ax, pr.width-14));
    p.style.setProperty("--ax", ax+"px");
  }
  function hideFn(){ if(pop) pop.hidden=true; }
  function pick(e){
    var t=e.target;
    while(t && t!==d.body){
      if(t.tagName==="A" && (t.getAttribute("href")||"").indexOf("#fn")===0) return t;
      t=t.parentNode;
    }
    return null;
  }
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function pickTerm(e){
    var t=e.target;
    while(t && t!==d.body){
      if(t.tagName==="A" && t.classList && t.classList.contains("term-link")) return t;
      t=t.parentNode;
    }
    return null;
  }
  function showTerm(a){
    var href=a.getAttribute("href")||"";
    var k=href.indexOf("#c-"); if(k<0) return;
    var slug=href.slice(k+3);
    var box=d.getElementById("term-defs"); if(!box) return;
    var defs=null; try{ defs=JSON.parse(box.textContent); }catch(err){ return; }
    var it=defs[slug]; if(!it) return;
    var p=getPop();
    p.innerHTML='<b class="fn-term">'+esc(it.t)+'</b><span class="fn-def">'+esc(it.d)+'</span>';
    p.classList.add("term-view");
    p.hidden=false;
    var r=a.getBoundingClientRect(), pr=p.getBoundingClientRect();
    var left=r.left+r.width/2-pr.width/2;
    left=Math.max(10, Math.min(left, w.innerWidth-pr.width-10));
    var top=r.top-pr.height-8, above=top>=6;
    if(!above) top=r.bottom+8;
    p.setAttribute("data-side", above?"top":"bottom");
    p.style.left=left+"px";
    p.style.top=(top+(w.pageYOffset||0))+"px";
    var ax=Math.round(r.left+r.width/2-left);
    ax=Math.max(14, Math.min(ax, pr.width-14));
    p.style.setProperty("--ax", ax+"px");
  }
  d.addEventListener("mouseover",function(e){
    var a=pick(e); if(a){ showFn(a); return; }
    var t=pickTerm(e); if(t) showTerm(t);
  },false);
  d.addEventListener("mouseout", function(e){
    var a=pick(e); if(a){ hideFn(); return; }
    var t=pickTerm(e); if(t) hideFn();
  },false);
  d.addEventListener("focusin",  function(e){
    var a=pick(e); if(a){ showFn(a); return; }
    var t=pickTerm(e); if(t) showTerm(t);
  },false);
  d.addEventListener("focusout", hideFn, false);
  w.addEventListener("scroll", hideFn, {passive:true});

  /* ---------- toast（复用页面 #toast） ---------- */
  var tm=null;
  function say(msg){
    var t=d.getElementById("toast"); if(!t) return;
    t.textContent=msg; t.classList.add("show");
    clearTimeout(tm);
    tm=setTimeout(function(){ t.classList.remove("show"); },1600);
  }

  /* ---------- 2. 段落锚点 ---------- */
  var body=d.querySelector("article.body");
  function ok(p){
    if(!p || p.id) return false;
    if(p.closest(".art-key,.abs-m,.refs,.refs-note,.byline,.art-meta,.fn-pop,.art-hero")) return false;
    if(/ art-/.test(" "+(p.className||"")+" ")) return false;
    return (p.textContent||"").replace(/\s+/g,"").length>40;
  }
  function copy(u){
    if(navigator.clipboard && navigator.clipboard.writeText){
      return navigator.clipboard.writeText(u);
    }
    return new Promise(function(res){
      var ta=d.createElement("textarea");
      ta.value=u; ta.style.position="fixed"; ta.style.opacity="0";
      d.body.appendChild(ta); ta.select();
      try{ d.execCommand("copy"); }catch(err){}
      d.body.removeChild(ta); res();
    });
  }
  if(body){
    var n=0, ps=body.querySelectorAll("p");
    for(var i=0;i<ps.length;i++){
      (function(p){
        if(!ok(p)) return;
        n++; p.id="p-"+n;
        p.classList.add("p-anchored");
        var a=d.createElement("a");
        a.className="p-anchor"; a.href="#"+p.id; a.setAttribute("aria-hidden","true"); a.tabIndex=-1;
        a.setAttribute("aria-label","复制这一段链接");
        a.textContent="¶";
        a.addEventListener("click",function(e){
          e.preventDefault();
          var u=location.protocol+"//"+location.host+location.pathname+"#"+p.id;
          copy(u).then(function(){
            try{ history.replaceState(null,"","#"+p.id); }catch(err){}
            say("已复制本段链接");
          },function(){ say("复制失败"); });
        });
        p.appendChild(a);
      })(ps[i]);
    }
  }

  /* ---------- 3. 记住读到哪 ---------- */
  var KEY="rwzj_pos_"+slug;
  function curSec(){
    if(!body) return "";
    var hs=body.querySelectorAll('h2[id^="sec-"]'), y=(w.pageYOffset||0)+140, id="";
    for(var i=0;i<hs.length;i++){ if(hs[i].offsetTop<=y) id=hs[i].id; }
    return id;
  }
  var pending=false;
  w.addEventListener("scroll",function(){
    if(pending) return; pending=true;
    setTimeout(function(){
      pending=false;
      try{
        localStorage.setItem(KEY, JSON.stringify({y:Math.round(w.pageYOffset||0), s:curSec(), t:Date.now()}));
      }catch(e){}
    },450);
  },{passive:true});

  (function resume(){
    var raw=null;
    try{ raw=localStorage.getItem(KEY); }catch(e){}
    if(!raw) return;
    var o=null; try{ o=JSON.parse(raw); }catch(e){ return; }
    if(!o || !o.y || o.y<700) return;
    var max=Math.max(0,(d.documentElement.scrollHeight - (w.innerHeight||0)));
    if(o.y > max-400) return;
    var bar=d.createElement("div");
    bar.className="resume-bar";
    bar.innerHTML='<button type="button" class="resume-go">继续上次阅读</button><button type="button" class="resume-x" aria-label="关闭">×</button>';
    d.body.appendChild(bar);
    bar.querySelector(".resume-go").addEventListener("click",function(){
      try{ w.scrollTo({top:o.y, behavior:"smooth"}); }catch(err){ w.scrollTo(0,o.y); }
      if(bar.parentNode) bar.parentNode.removeChild(bar);
    });
    bar.querySelector(".resume-x").addEventListener("click",function(){
      if(bar.parentNode) bar.parentNode.removeChild(bar);
    });
    setTimeout(function(){ if(bar.parentNode) bar.classList.add("fade"); },9000);
    setTimeout(function(){ if(bar.parentNode) bar.parentNode.removeChild(bar); },10400);
  })();
})();

/* ===== 索引页筛选 ===== */
(function(){
  var d=document;
  var wrap=d.querySelector('.catalog'); if(!wrap) return;
  var tbody=d.getElementById('catalog-rows'); if(!tbody) return;
  var rows=[].slice.call(tbody.querySelectorAll('tr'));
  var filters={cat:'',series:'',month:''};
  var countEl=wrap.querySelector('.cat-count b');
  var empty=wrap.querySelector('.cat-empty');

  function apply(){
    var n=0;
    rows.forEach(function(tr){
      var ok=true;
      for(var g in filters){
        if(filters[g] && tr.getAttribute('data-'+g)!==filters[g]){ ok=false; break; }
      }
      tr.hidden=!ok;
      if(ok) n++;
    });
    if(countEl) countEl.textContent=n;
    if(empty) empty.hidden = n>0;
  }

  wrap.querySelectorAll('.cat-filter').forEach(function(f){
    f.addEventListener('click',function(e){
      var b=e.target.closest('.cf-chip'); if(!b) return;
      var g=f.getAttribute('data-g');
      filters[g]=b.getAttribute('data-v');
      f.querySelectorAll('.cf-chip').forEach(function(x){ x.classList.toggle('on', x===b); });
      apply();
    });
  });
})();

/* ===== 注释总目筛选 ===== */
(function(){
  var d=document;
  var inp=d.getElementById('ct-input'); if(!inp) return;
  var hint=d.getElementById('ct-hint'), empty=d.getElementById('ct-empty');
  var totalAll=parseInt((hint&&hint.textContent||'').replace(/\D+/g,''),10)||0;
  var loadP={};
  function lazy(){ return [].slice.call(d.querySelectorAll('details.ct-year-lazy')); }
  function loadOne(el){
    var y=el.getAttribute('data-year');
    if(el.getAttribute('data-loaded')==='1') return Promise.resolve();
    if(loadP[y]) return loadP[y];
    loadP[y]=fetch('citations-data/'+y+'.json',{credentials:'same-origin'})
      .then(function(r){return r.json();})
      .then(function(j){ el.querySelector('.ct-ybody').innerHTML=j.html; el.setAttribute('data-loaded','1'); })
      .catch(function(){});
    return loadP[y];
  }
  function loadAll(){ return Promise.all(lazy().map(loadOne)); }
  function run(){
    var q=inp.value.trim().toLowerCase();
    var groups=[].slice.call(d.querySelectorAll('.ct-group'));
    var n=0;
    groups.forEach(function(g){
      var k=0;
      [].forEach.call(g.querySelectorAll('.ct-list li'),function(li){
        var t=(li.getAttribute('data-t')||'').toLowerCase();
        var ok=!q||t.indexOf(q)>=0;
        li.hidden=!ok; if(ok)k++;
      });
      g.hidden=(k===0); n+=k;
    });
    [].slice.call(d.querySelectorAll('.ct-year')).forEach(function(sec){
      if(q){ sec.hidden = ![].slice.call(sec.querySelectorAll('.ct-group')).some(function(g){return !g.hidden;}); }
      else { sec.hidden=false; }
    });
    if(hint) hint.textContent=q?('匹配 '+n+' 条'):('共 '+totalAll+' 条');
    if(empty) empty.hidden=(n>0);
  }
  lazy().forEach(function(el){ el.addEventListener('toggle',function(){ if(el.open){ loadOne(el).then(run); } }); });
  var t=null;
  inp.addEventListener('input',function(){
    clearTimeout(t);
    t=setTimeout(function(){ if(inp.value.trim()){ loadAll().then(run); } else { run(); } },180);
  });
  run();
})();

/* ---------- 导航下拉：同时只开一个；点外部 / Esc 关闭 ---------- */
(function(){
  var nav = document.getElementById("nav");
  if(!nav) return;
  var grps = [].slice.call(nav.querySelectorAll("details.nav-grp"));
  if(!grps.length) return;
  function closeAll(except){
    grps.forEach(function(d){ if(d !== except && d.open) d.open = false; });
  }
  grps.forEach(function(d){
    d.addEventListener("toggle", function(){ if(d.open) closeAll(d); });
  });
  document.addEventListener("click", function(e){
    if(!nav.contains(e.target)) closeAll(null);
  });
  document.addEventListener("keydown", function(e){
    if(e.key === "Escape" || e.keyCode === 27) closeAll(null);
  });
})();

/* ---------- 页脚分组：桌面恒展开，手机收成三行 ----------
   结构默认带 open（无 JS 时全展开，内容不会丢），这里只在窄屏收起来。 */
(function(){
  var dts = [].slice.call(document.querySelectorAll(".foot-nav details.fc"));
  if(!dts.length) return;
  var mq = window.matchMedia("(max-width: 720px)");
  function apply(narrow){ dts.forEach(function(d){ d.open = !narrow; }); }
  if(mq.matches) apply(true);
  var last = mq.matches;
  function onChange(e){
    if(e.matches === last) return;
    last = e.matches;
    apply(e.matches);
  }
  if(mq.addEventListener) mq.addEventListener("change", onChange);
  else if(mq.addListener) mq.addListener(onChange);
})();

/* ---------- 投稿体例自检（纯前端，内容不出浏览器） ---------- */
(function(){
  var box = document.getElementById("schk");
  if(!box) return;
  var input = document.getElementById("schk-input");
  var btn   = document.getElementById("schk-run");
  var out   = document.getElementById("schk-out");
  if(!input || !btn || !out) return;

  function wc(t){ return t.replace(/\s/g, "").length; }

  function analyze(t){
    var words = wc(t);
    var marks = t.match(/〔\d+〕/g) || [];
    var nums = [];
    for(var i=0;i<marks.length;i++){
      var n = parseInt(marks[i].replace(/[〔〕]/g, ""), 10);
      if(!isNaN(n) && nums.indexOf(n) < 0) nums.push(n);
    }
    nums.sort(function(a,b){ return a-b; });
    var maxN = nums.length ? nums[nums.length-1] : 0;
    var secs = (t.match(/(^|\n)\s*[一二三四五六七八九十]{1,3}[、.．]/g) || []).length;
    var hasAbs = /摘要/.test(t), hasKw = /关键词/.test(t);
    var absLen = 0;
    var m = t.match(/摘要\s*[：:]\s*([\s\S]{0,1200})/);
    if(m) absLen = wc(m[1].split(/关键词|〔1〕|\n\n/)[0]);
    var kwCount = 0;
    var k = t.match(/关键词\s*[：:]\s*([^\n]{0,120})/);
    if(k){
      var parts = k[1].split(/[；;、,，]/);
      for(var j=0;j<parts.length;j++) if(parts[j].trim()) kwCount++;
    }
    var gaps = [];
    for(var q=1;q<=maxN;q++) if(nums.indexOf(q) < 0) gaps.push(q);
    return {words:words, marks:marks.length, uniq:nums.length, maxN:maxN, gaps:gaps,
            secs:secs, hasAbs:hasAbs, hasKw:hasKw, absLen:absLen, kwCount:kwCount};
  }

  function render(a){
    // 文体以作者在表单里选的为准；没选才按字数猜
    var kindEl = document.getElementById("sub-kind");
    var declared = kindEl ? kindEl.value : "";
    var long = declared === "长文" ? true : declared === "短评" ? false : (a.words >= 3000);
    var rows = [];
    function ok(cond, text){ rows.push('<li class="' + (cond?"schk-ok":"schk-bad") + '">' + (cond?"✓ ":"✗ ") + text + '</li>'); }

    if(long){
      if(a.words < 3000)       ok(false, "字数 " + a.words + "，长文要 3,000 字以上（不够就改投短评档）");
      else if(a.words > 12000) ok(false, "字数 " + a.words + "，超过 12,000 字上限，考虑拆成两篇");
      else                     ok(true,  "字数 " + a.words + "（按长文标准）");
    }else{
      if(a.words < 1500)       ok(false, "字数 " + a.words + "，短评也要 1,500 字以上");
      else if(a.words > 3000)  ok(false, "字数 " + a.words + "，超过短评上限 3,000，应改投长文档");
      else                     ok(true,  "字数 " + a.words + "（按短评标准）");
    }

    var need = long ? 5 : 3;
    ok(a.uniq >= need, "注释 " + a.uniq + " 条" + (a.uniq >= need ? "" : "，至少要 " + need + " 条"));

    if(a.maxN > 0){
      ok(a.gaps.length === 0, a.gaps.length === 0
         ? "注号 1–" + a.maxN + " 连续"
         : "注号缺 " + a.gaps.join("、") + "（正文标了但注释里没有，或中间跳号）");
    }

    if(long){
      if(!a.hasAbs){
        ok(false, "长文需要摘要（300–500 字）");
      } else {
        var absOk = a.absLen >= 300 && a.absLen <= 520;
        ok(absOk, "摘要 " + a.absLen + " 字"
          + (absOk ? "" : a.absLen < 300 ? "，短了，要 300–500 字" : "，长了，要 300–500 字"));
      }
      if(!a.hasKw){
        ok(false, "长文需要关键词（3–5 个）");
      } else {
        var kwOk = a.kwCount >= 3 && a.kwCount <= 5;
        ok(kwOk, "关键词 " + a.kwCount + " 个"
          + (kwOk ? "" : a.kwCount < 3 ? "，至少要 3 个" : "，最多 5 个"));
      }
      ok(a.secs >= 6, "分节 " + a.secs + " 节" + (a.secs < 6 ? "，长文建议 6–10 节" : ""));
    }

    var bad = (rows.join("").match(/schk-bad/g) || []).length;
    out.hidden = false;
    out.innerHTML = '<p class="schk-sum">' + (bad === 0
        ? '<span class="schk-ok">体例上没有硬伤。</span> 内容还得出你自己判断。'
        : '<span class="schk-bad">' + bad + ' 项待改。</span> 逐条看过再投，省一轮来回。')
      + '</p><ul>' + rows.join("") + '</ul>'
      + '<p class="schk-hint" style="margin:10px 0 0">这里只查体例，不判断写得好不好。检查在本地完成，正文没有上传。</p>';
  }

  btn.addEventListener("click", function(){
    var t = input.value || "";
    if(wc(t) < 50){ out.hidden=false; out.innerHTML='<p class="schk-bad">太短了，先把完整正文贴进来。</p>'; return; }
    render(analyze(t));
  });
})();

/* ---------- 投稿 AI 初评（需勾选同意） ---------- */
(function(){
  var agree = document.getElementById("schk-agree");
  var aibtn = document.getElementById("schk-ai-run");
  var aiout = document.getElementById("schk-ai-out");
  var input = document.getElementById("schk-input");
  if(!agree || !aibtn || !aiout || !input) return;

  agree.addEventListener("change", function(){
    aibtn.disabled = !agree.checked;
  });

  aibtn.addEventListener("click", function(){
    var t = (input.value || "").trim();
    if(t.length < 200){
      aiout.hidden = false;
      aiout.innerHTML = '<p class="schk-bad">正文太短，先贴完整的再让 AI 看。</p>';
      return;
    }
    aibtn.disabled = true;
    aiout.hidden = false;
    aiout.innerHTML = '<p class="schk-loading">正在读……通常十几秒，长稿会久一些。</p>';

    fetch("/api/subcheck", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({text: t})
    }).then(function(r){ return r.json().then(function(j){ return {ok:r.ok, j:j}; }); })
      .then(function(o){
        if(o.j && o.j.ok){
          aiout.innerHTML = '<p class="ai-body">' + esc(o.j.comments) + '</p>'
            + '<p class="ai-note">由第三方大模型服务生成，依据体例标准给出的初步意见，仅供参考，不构成审稿结论。' + '<a class="ai-policy" href="privacy.html">隐私说明</a>' + '</p>';
        }else{
          aiout.innerHTML = '<p class="schk-bad">' + esc((o.j && o.j.error) || "没拿到结果，稍后再试。") + '</p>';
        }
      })
      .catch(function(){
        aiout.innerHTML = '<p class="schk-bad">网络或服务出问题了，稍后再试。</p>';
      })
      .then(function(){
        aibtn.disabled = !agree.checked;
      });
  });

  function esc(s){
    return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  }
})();

/* ---------- 工具 01：引文格式转换 ---------- */
(function(){
  var type = document.getElementById("cit-type");
  if(!type) return;
  var g = function(id){ return (document.getElementById(id) || {}).value || ""; };
  var el = function(id){ return document.getElementById(id); };
  var trim = function(s){ return String(s||"").trim(); };

  var LABEL = {
    book:    ["出版社", "生活·读书·新知三联书店"],
    journal: ["期刊名", "社会学研究"],
    web:     ["网站名", "中国政府网"],
    news:    ["报纸名", "人民日报"],
    thesis:  ["授予单位", "北京大学"]
  };

  function syncFields(){
    var t = type.value;
    var lab = LABEL[t] || LABEL.book;
    var sl = el("cit-source-lab");
    if(sl) sl.textContent = lab[0];
    var si = el("cit-source");
    if(si) si.placeholder = lab[1];
    var jr = el("cit-jrow"); if(jr) jr.hidden = (t !== "journal");
    var wr = el("cit-webrow"); if(wr) wr.hidden = (t !== "web");
    var pl = el("cit-place"); if(pl) pl.parentElement.hidden = (t === "journal" || t === "web" || t === "news");
  }
  type.addEventListener("change", syncFields);
  syncFields();

  function authors(raw){
    return trim(raw).split(/[；;、]/).map(function(x){ return x.trim(); }).filter(Boolean);
  }
  function apaAuthors(A){
    if(!A.length) return "";
    if(A.length === 1) return A[0];
    return A.slice(0,-1).join(", ") + ", & " + A[A.length-1];
  }
  function mlaAuthors(A){
    if(!A.length) return "";
    if(A.length === 1) return A[0];
    if(A.length === 2) return A[0] + ", and " + A[1];
    if(A.length === 3) return A[0] + ", " + A[1] + ", and " + A[2];
    return A[0] + ", et al.";
  }
  function lead(a){
    if(!a) return "";
    return /[.。]$/.test(a) ? a + " " : a + ". ";
  }
  function joinNonEmpty(list, sep){
    return list.filter(function(x){ return x && String(x).trim(); }).join(sep);
  }

  function build(){
    var t = type.value;
    var A = authors(g("cit-author"));
    var T = trim(g("cit-title"));
    var S = trim(g("cit-source"));
    var P = trim(g("cit-place"));
    var Y = trim(g("cit-year"));
    var V = trim(g("cit-vol"));
    var I = trim(g("cit-issue"));
    var PG = trim(g("cit-pages"));
    var U = trim(g("cit-url"));

    var aCn  = A.join("，");
    var aApa = apaAuthors(A);
    var aMla = mlaAuthors(A);
    var gb = "", apa = "", mla = "";

    if(t === "book"){
      gb  = lead(aCn) + T + "[M]. " + (P ? P + ": " : "") + S + ", " + Y + (PG ? ": " + PG : "") + ".";
      apa = aApa + " (" + Y + "). " + T + ". " + S + ".";
      mla = lead(aMla) + T + ". " + S + ", " + Y + ".";
    } else if(t === "journal"){
      var gbLoc = Y;
      if(V)      gbLoc += ", " + V + (I ? "(" + I + ")" : "");
      else if(I) gbLoc += "(" + I + ")";
      gb = lead(aCn) + T + "[J]. " + S + ", " + gbLoc + (PG ? ": " + PG : "") + ".";

      var apaTail = S;
      if(V)  apaTail += ", " + V;
      if(I)  apaTail += "(" + I + ")";
      if(PG) apaTail += ", " + PG;
      apa = aApa + " (" + Y + "). " + T + ". " + apaTail + ".";

      var mlaTail = S;
      if(V)  mlaTail += ", vol. " + V;
      if(I)  mlaTail += ", no. " + I;
      mlaTail += ", " + Y;
      if(PG) mlaTail += ", pp. " + PG;
      mla = lead(aMla) + "\"" + T + ".\" " + mlaTail + ".";
    } else if(t === "web"){
      gb  = lead(aCn) + T + "[EB/OL]. " + (Y ? "(" + Y + "). " : "") + (U ? U + "." : "");
      apa = aApa + (Y ? " (" + Y + "). " : " ") + T + ". " + S + (U ? ". " + U : "") + ".";
      mla = lead(aMla) + "\"" + T + ".\" " + joinNonEmpty([S, Y, U], ", ") + ".";
    } else if(t === "news"){
      gb  = lead(aCn) + T + "[N]. " + S + ", " + Y + (PG ? "(" + PG + ")" : "") + ".";
      apa = aApa + " (" + Y + "). " + T + ". " + S + ".";
      mla = lead(aMla) + "\"" + T + ".\" " + joinNonEmpty([S, Y], ", ") + ".";
    } else if(t === "thesis"){
      gb  = lead(aCn) + T + "[D]. " + (P ? P + ": " : "") + S + ", " + Y + ".";
      apa = aApa + " (" + Y + "). " + T + " [学位论文]. " + S + ".";
      mla = lead(aMla) + T + ". " + Y + ". " + S + ", 学位论文.";
    }

    el("out-gb").textContent  = gb.replace(/\s+/g, " ").replace(/\s+([.。])/g, "$1").trim();
    el("out-apa").textContent = apa.replace(/\s+/g, " ").trim();
    el("out-mla").textContent = mla.replace(/\s+/g, " ").trim();
    el("cit-out").hidden = false;
  }
  el("cit-run").addEventListener("click", build);
})();

/* ---------- 工具 02：注释编号检查 ---------- */
(function(){
  var input = document.getElementById("nt-input");
  if(!input) return;
  var btn = document.getElementById("nt-run");
  var out = document.getElementById("nt-out");

  function wc(t){ return t.replace(/\s/g,"").length; }
  function nums(seg){
    var re = /[〔\[(（](\d{1,3})[〕\])）]/g, m, r=[];
    while((m = re.exec(seg))) r.push(parseInt(m[1],10));
    return r;
  }
  function uniq(a){ var s=[],i; for(i=0;i<a.length;i++) if(s.indexOf(a[i])<0) s.push(a[i]); return s.sort(function(x,y){return x-y;}); }

  btn.addEventListener("click", function(){
    var t = input.value || "";
    if(t.replace(/\s/g,"").length < 100){
      out.hidden = false;
      out.innerHTML = '<p class="tool-bad">太短了，把整篇贴进来（正文和注释一起）。</p>';
      return;
    }
    var m = t.match(/(^|\n)[ \t]*(注释|注|Notes?|Endnotes)[ \t]*[：:]?[ \t]*(\n|$)/i);
    var head, body, noteSeg, hasNotes = false;
    if(m){
      hasNotes = true;
      head = t.slice(0, m.index);
      body = head;
      noteSeg = t.slice(m.index + m[0].length);
    } else {
      body = t; noteSeg = "";
    }

    var bAll = nums(body), nAll = nums(noteSeg);
    var bSet = uniq(bAll), nSet = uniq(nAll);
    var allSet = uniq(bSet.concat(nSet));
    var max = allSet.length ? allSet[allSet.length-1] : 0;

    var gaps = [];
    for(var i=1;i<=max;i++) if(allSet.indexOf(i)<0) gaps.push(i);

    var missNote = hasNotes ? bSet.filter(function(x){ return nSet.indexOf(x)<0; }) : [];
    var missCite = hasNotes ? nSet.filter(function(x){ return bSet.indexOf(x)<0; }) : [];

    var count = {};
    bAll.forEach(function(x){ count[x] = (count[x]||0)+1; });
    var multi = Object.keys(count).filter(function(k){ return count[k] > 1; })
                  .map(function(k){ return k+"×"+count[k]; });

    var rows = [];
    function line(ok, text){
      rows.push('<li class="'+(ok?"tool-ok":"tool-bad")+'">'+(ok?"✓ ":"✗ ")+text+'</li>');
    }

    if(!allSet.length){
      out.hidden = false;
      out.innerHTML = '<p class="tool-bad">没找到任何编号。它认的是〔1〕[1]（1）这类写法。</p>';
      return;
    }

    line(max === allSet.length, "编号范围 1–" + max + "，共 " + allSet.length + " 个不同编号"
         + (max === allSet.length ? "" : "（中间有缺口）"));
    line(gaps.length === 0, gaps.length === 0 ? "编号连续，没有跳号" : "跳号：" + gaps.join("、"));

    if(hasNotes){
      line(missNote.length === 0, missNote.length === 0
           ? "正文引用的编号都有对应注释"
           : "正文引了但注释里没有：" + missNote.join("、"));
      line(missCite.length === 0, missCite.length === 0
           ? "注释里的编号都在正文被引过"
           : "注释写了但正文没引：" + missCite.join("、") + "（可能是删段落忘了删注）");
    } else {
      rows.push('<li class="tool-warn">⚠ 没找到「注释」小标题，只查了编号连续性。想把正文和注释对上，请在文末加一行「注释」。</li>');
    }

    var bad = (rows.join("").match(/tool-bad/g) || []).length;
    out.hidden = false;
    out.innerHTML = '<p class="tool-sum">'
      + (bad === 0 ? '<span class="tool-ok">编号没问题。</span>' : '<span class="tool-bad">' + bad + ' 处要改。</span>')
      + (multi.length ? ' 重复引用：' + multi.join("、") : '')
      + '</p><ul class="tool-list">' + rows.join("") + '</ul>'
      + '<p class="tool-note" style="margin-top:10px">只查编号，不判断注释内容写得对不对。检查在本机完成。</p>';
  });
})();

/* ---------- 离线：WiFi / 桌面才自动灌缓存；其它情况用页脚「离线下载」按钮 ---------- */
(function(){
  if(!("serviceWorker" in navigator)) return;
  var ua = navigator.userAgent || "";
  var isMobile = /Android|iPhone|iPad|iPod|Windows Phone|Mobile/i.test(ua) ||
                 (navigator.maxTouchPoints > 1 && /Mac/.test(ua));
  var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
  var auto = false;
  if(conn){
    if(conn.saveData === true) auto = false;
    else if(conn.type) auto = (conn.type === "wifi");
    else auto = !isMobile;
  } else {
    auto = !isMobile;   // Safari / iOS 无 NetworkInformation：桌面默认自动，手机交给按钮
  }

  var BTN = "offline-btn";
  function setText(t){ var b = document.getElementById(BTN); if(b) b.textContent = t; }
  function ready(){ try{ return localStorage.getItem("rwzj_offline_done") === "1"; }catch(e){ return false; } }
  if(ready()) setText("离线已就绪 \u2713");

  var running = false;
  if(navigator.serviceWorker.addEventListener){
    navigator.serviceWorker.addEventListener("message", function(ev){
      var d = ev.data || {};
      if(d.type === "rwzj-prefetch"){
        if(d.finished){
          try{ localStorage.setItem("rwzj_offline_done","1"); localStorage.setItem("rwzj_offline_at", String(Date.now())); }catch(e){}
          running = false; setText("离线已就绪 \u2713");
        } else if(running){
          setText("离线下载 " + d.done + "/" + d.total);
        }
      }
    });
  }

  function start(){
    if(running) return;
    running = true; setText("离线下载中\u2026");
    navigator.serviceWorker.ready.then(function(reg){
      try{ if(reg.active) reg.active.postMessage("prefetch"); }catch(e){ running = false; setText("离线下载"); }
    }).catch(function(){ running = false; setText("离线下载"); });
  }

  document.addEventListener("click", function(e){
    var a = e.target && e.target.closest ? e.target.closest("#" + BTN) : null;
    if(!a) return;
    e.preventDefault();
    start();
  });

  // 7 天内已经下过就不再自动重跑（新文章 7 天后自动补；急用时点「离线下载」）
  if(auto){
    var last = 0;
    try{ last = Number(localStorage.getItem("rwzj_offline_at") || 0) || 0; }catch(e){}
    if(!last || (Date.now() - last) > 7 * 864e5){
      navigator.serviceWorker.ready.then(function(){
        setTimeout(start, 3500);   // 等首屏稳定再开始，避免抢带宽
      }).catch(function(){});
    }
  }
})();

/* ---------- iOS 安装引导（系统不弹安装提示，只能自己说一句） ---------- */
(function(){
  var ua = navigator.userAgent || "";
  var isIOS = /iPad|iPhone|iPod/.test(ua) ||
              (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if(!isIOS) return;
  var standalone = (window.navigator.standalone === true) ||
                   (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  if(standalone) return;

  var K = "rwzj_ios_tip";
  try{ if(localStorage.getItem(K)) return; }catch(e){}

  var bar = document.createElement("div");
  bar.className = "tipbar";
  bar.setAttribute("role", "status");
  bar.innerHTML = '<p>点下方的「分享」，选「添加到主屏幕」，之后断网也能读全部文章。</p>';
  var c = document.createElement("button");
  c.className = "close"; c.setAttribute("aria-label", "关闭"); c.textContent = "\u00d7";
  c.addEventListener("click", function(){
    try{ localStorage.setItem(K, "1"); }catch(e){}
    if(bar.parentNode) bar.parentNode.removeChild(bar);
  });
  bar.appendChild(c);
  document.body.appendChild(bar);
})();

/* ---------- 工具 03：中文标点与混排自查 ---------- */
(function(){
  var input = document.getElementById("pt-input");
  if(!input) return;
  var btn = document.getElementById("pt-run");
  var out = document.getElementById("pt-out");

  function ctx(t, i, len){
    var a = Math.max(0, i - 8), b = Math.min(t.length, i + len + 8);
    return (a > 0 ? "…" : "") + t.slice(a, b).replace(/\n/g, " ") + (b < t.length ? "…" : "");
  }

  btn.addEventListener("click", function(){
    var t = input.value || "";
    if(t.replace(/\s/g, "").length < 20){
      out.hidden = false;
      out.innerHTML = '<p class="tool-bad">太短了，贴一段完整的正文。</p>';
      return;
    }

    var found = [];
    function scan(re, kind, fix, limit){
      var m, n = 0;
      re.lastIndex = 0;
      while((m = re.exec(t))){
        if(n++ >= limit) break;
        // 跳过网址里的半角符号
        var around = t.slice(Math.max(0, m.index - 20), m.index + 20);
        if(/https?:\/\/|www\./.test(around) && /[,;:?!]/.test(m[0])) continue;
        found.push({kind: kind, ctx: ctx(t, m.index, m[0].length), fix: fix});
      }
    }

    // 一、中英混排：汉字紧挨字母
    scan(/([\u4e00-\u9fa5])([A-Za-z])|([A-Za-z])([\u4e00-\u9fa5])/g, "中英混排", "汉字与字母之间加一个空格", 8);
    // 二、中文句里的半角标点
    scan(/([\u4e00-\u9fa5])([,;:?!])|([,;:?!])([\u4e00-\u9fa5])/g, "半角标点", "改用全角「，；：？！」", 8);
    // 三、重复标点
    scan(/([，。；：！？])\1+/g, "重复标点", "删掉重复的那个", 6);
    // 四、省略号写法
    scan(/\.{3,}/g, "省略号", "写成「……」", 6);
    // 五、行首多余空格
    var lines = t.split("\n"), lead = 0;
    for(var i = 0; i < lines.length; i++){
      if(/^[ \t\u3000]+/.test(lines[i]) && lines[i].trim() && lead < 5){
        lead++;
        found.push({kind: "行首空格", ctx: "第 " + (i+1) + " 行：" + lines[i].trim().slice(0, 24), fix: "去掉行首空白"});
      }
    }

    if(!found.length){
      out.hidden = false;
      out.innerHTML = '<p class="tool-sum"><span class="tool-ok">没查出问题。</span></p>'
        + '<p class="tool-note" style="margin-top:8px">只查能确定的那五类，不判文风。</p>';
      return;
    }

    var groups = {};
    found.forEach(function(f){ (groups[f.kind] = groups[f.kind] || []).push(f); });

    var html = '<p class="tool-sum"><span class="tool-bad">' + found.length + ' 处问题。</span></p><ul class="tool-list">';
    Object.keys(groups).forEach(function(k){
      groups[k].forEach(function(f){
        html += '<li><b>' + k + '</b>　<span class="pt-fix">' + f.fix + '</span>'
             + '<div class="pt-ctx">' + esc(f.ctx) + '</div></li>';
      });
    });
    html += '</ul><p class="tool-note" style="margin-top:10px">只列前几处，同类问题多了就只显示这么多。检查在本机完成。</p>';
    out.hidden = false;
    out.innerHTML = html;

    function esc(s){
      return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
    }
  });
})();

/* ---------- 同页锚点：重复点击也滚动（hash 不变时浏览器不再自动滚） ---------- */
(function(){
  var nav=document.getElementById("nav");
  if(!nav)return;
  nav.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a[href]");
    if(!a)return;
    var href=a.getAttribute("href")||"";
    var i=href.indexOf("#");
    if(i<0)return;
    var path=href.slice(0,i), hash=href.slice(i+1);
    if(!hash)return;
    var here=location.pathname.replace(/\/index\.html$/,"/");
    var there=(path||here).replace(/\/index\.html$/,"/");
    if(there && there!==here)return;         /* 跨页 → 正常跳转 */
    var el=document.getElementById(decodeURIComponent(hash));
    if(!el)return;
    e.preventDefault();
    if(location.hash!=="#"+hash){ try{history.replaceState(null,"","#"+hash);}catch(_){} }
    if(el.scrollIntoView) el.scrollIntoView({behavior:"smooth",block:"start"});
  },false);
})();


/* ---------- 系列页：阅读进度（2026-12-16） ---------- */
(function(){
  var blocks=[].slice.call(document.querySelectorAll('.series-block'));
  if(!blocks.length) return;
  var read={};
  try{ (JSON.parse(localStorage.getItem('rwzj_history')||'[]')||[]).forEach(function(x){ if(x&&x.slug) read[x.slug]=1; }); }catch(e){}
  try{ var pr=JSON.parse(localStorage.getItem('rwzj_progress')||'{}'); Object.keys(pr).forEach(function(k){ read[k]=1; }); }catch(e){}
  blocks.forEach(function(b){
    var links=[].slice.call(b.querySelectorAll('.arow a.t'));
    if(!links.length) return;
    var n=0;
    links.forEach(function(a){
      var slug=(a.getAttribute('href')||'').replace(/\.html.*$/,'');
      if(read[slug]){ n++; var sp=document.createElement('span'); sp.className='read-tag'; sp.textContent='\u2713 \u5df2\u8bfb'; a.parentNode.appendChild(sp); }
    });
    if(n>0){
      var h=b.querySelector('.series-h');
      if(h){ var tag=document.createElement('span'); tag.className='ser-prog'; tag.textContent='\u4f60\u5df2\u8bfb '+n+'/'+links.length; h.appendChild(tag); }
    }
  });
})();


/* ---------- 英文搜索页（2026-12-16 建，2026-12-24 加全文分片） ---------- */
(function(){
  var q=document.getElementById('en-q'); if(!q) return;
  var n=document.getElementById('en-n'), out=document.getElementById('en-results');
  var TXT=window.EN_TXT=window.EN_TXT||{};
  var ROOT=(document.body&&document.body.dataset.root)||"";
  var VER=(function(){var el=document.querySelector('script[src*="app.js?v="]');return el?el.src.split("?v=")[1]:"1";})();
  var busy=false, hitsN=0, reached=false;
  function esc(s){return (s||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function snip(body, terms){
    if(!body) return '';
    var low=body.toLowerCase(), p=-1;
    for(var i=0;i<terms.length;i++){ p=low.indexOf(terms[i]); if(p>=0) break; }
    if(p<0) return '';
    var a=Math.max(0,p-70), b=Math.min(body.length,p+110);
    return (a>0?'\u2026':'')+body.slice(a,b).trim()+(b<body.length?'\u2026':'');
  }
  function render(){
    var t=q.value.trim().toLowerCase(); var idx=window.EN_IDX||[];
    if(!t){ if(n)n.textContent=''; if(out)out.innerHTML=''; hitsN=0; return; }
    var terms=t.split(/\s+/); var hit=[];
    idx.forEach(function(x){
      var base=((x.t||'')+' '+(x.c||'')+' '+(x.e||'')+' '+(x.a||'')).toLowerCase();
      var body=(TXT[x.s]||'').toLowerCase();
      var ok=true;
      for(var i=0;i<terms.length;i++){ if(base.indexOf(terms[i])<0 && body.indexOf(terms[i])<0){ok=false;break;} }
      if(ok) hit.push(x);
    });
    hitsN=hit.length;
    if(n) n.textContent = hit.length+(hit.length===1?' result':' results') + (busy?' \u00b7 full text '+Object.keys(TXT).length+'/'+idx.length:'');
    if(out) out.innerHTML = hit.map(function(x){
      var sn = (TXT[x.s] && ((x.t||'')+' '+(x.a||'')).toLowerCase().indexOf((t.split(/\s+/)[0]||''))<0) ? snip(TXT[x.s], t.split(/\s+/)) : '';
      return '<li class="en-item"><a class="en-t" href="/renwen-zhaji/en/'+x.s+'.html">'+esc(x.t)+'</a>'
        +'<p class="en-meta">'+esc(x.c||'')+' \u00b7 <span class="num">'+esc(x.d||'')+'</span></p>'
        +(sn?'<p class="en-snip">'+esc(sn)+'</p>':'')+'</li>';
    }).join('');
  }
  function loadOne(s, cb){
    if(TXT[s]!=null){ cb(); return; }
    var sc=document.createElement('script');
    sc.src=ROOT+'en/data-full/'+encodeURIComponent(s)+'.js?v='+VER;
    sc.onload=function(){ cb(); };
    sc.onerror=function(){ cb(); };
    document.head.appendChild(sc);
  }
  function ensure(){
    if(busy) return;
    var idx=window.EN_IDX||[];
    var todo=idx.map(function(x){return x.s;}).filter(function(s){return TXT[s]==null;});
    if(!todo.length) return;
    busy=true; var i=0;
    (function next(){
      if(i>=todo.length){ busy=false; render(); return; }
      var batch=todo.slice(i,i+6); i+=6; var left=batch.length;
      batch.forEach(function(s){
        loadOne(s, function(){
          if(--left===0){
            render();
            if(hitsN>=12){ busy=false; render(); return; }
            next();
          }
        });
      });
    })();
  }
  if(q.form) q.form.addEventListener('submit',function(e){e.preventDefault();});
  q.addEventListener('input', function(){ render(); ensure(); });
  render();
})();


/* ---------- 订阅表单（2026-12-16，从内联移到此处） ---------- */
(function(){
  var f=document.getElementById('sub-form'); if(!f) return;
  var em=document.getElementById('sub-email'), btn=document.getElementById('sub-btn'), msg=document.getElementById('sub-msg');
  function say(t,k){ if(!msg) return; msg.textContent=t; msg.className='sub-msg'+(k?' is-'+k:''); }
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var v=(em.value||'').trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){ say('请填写正确的邮箱地址。','err'); em.focus(); return; }
    btn.disabled=true; say('正在提交…','');
    fetch('/api/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:v})})
      .then(function(r){return r.json();})
      .then(function(d){ if(d&&d.ok){ say(d.message||'订阅成功，请查收确认邮件。','ok'); f.reset(); } else { say((d&&d.message)||'订阅失败，请稍后再试。','err'); } })
      .catch(function(){ say('网络异常，请稍后再试。','err'); })
      .then(function(){ btn.disabled=false; });
  });
})();

/* ---------- 英文收藏页（2026-12-16，从内联移到此处） ---------- */
(function(){
  var o=document.getElementById('fav-list'); if(!o) return;
  var ALL=window.EN_FAV_ALL||[], raw=[];
  try{ raw=JSON.parse(localStorage.getItem('rwzj_favs')||'[]'); }catch(e){ raw=[]; }
  var set={}; raw.forEach(function(s){ set[s]=1; });
  var n=document.getElementById('fav-n');
  var hit=ALL.filter(function(x){ return set[x.s]; });
  if(!hit.length){ if(n)n.textContent=''; o.innerHTML='<li class="en-item"><p class="en-abs">Nothing saved yet. Use the star on any essay to save it here.</p></li>'; return; }
  if(n)n.textContent=hit.length+' saved';
  o.innerHTML=hit.map(function(x){ return '<li class="en-item"><a class="en-t" href="/renwen-zhaji/en/'+x.s+'.html">'+x.t+'</a><p class="en-meta">'+x.c+' · <span class="num">'+x.d+'</span></p></li>'; }).join('');
})();

/* ---------- 工具 04：样本量速算 ---------- */
(function(){
  var run = document.getElementById("ss-run");
  if(!run) return;
  var out = document.getElementById("ss-out");
  var type = document.getElementById("ss-type");
  var propRow = document.getElementById("ss-prop-row");
  var meanRow = document.getElementById("ss-mean-row");

  function val(id){
    var el = document.getElementById(id);
    if(!el) return null;
    var v = String(el.value || "").replace(/\s/g, "");
    if(v === "") return null;
    var x = Number(v);
    return isFinite(x) ? x : null;
  }

  type.addEventListener("change", function(){
    var isProp = type.value === "prop";
    propRow.hidden = !isProp;
    meanRow.hidden = isProp;
    out.hidden = true;
  });

  run.addEventListener("click", function(){
    var isProp = type.value === "prop";
    var z = {"90":1.6449, "95":1.9600, "99":2.5758}[document.getElementById("ss-conf").value];
    var conf = document.getElementById("ss-conf").value;
    var e = val("ss-e");
    var deff = val("ss-deff"); if(deff === null || deff <= 0) deff = 1;
    var N = val("ss-N");
    var rr = val("ss-rr"); if(rr === null) rr = 0;

    var errs = [], label = "", n0 = null;

    if(isProp){
      var p = val("ss-p"); if(p === null) p = 50;
      if(p <= 0 || p >= 100) errs.push("预期比例填 0–100 之间（不含 0 与 100）");
      if(e === null || e <= 0 || e >= 100) errs.push("允许误差要填大于 0 的百分点（如 5）");
      if(!errs.length){
        var pf = p/100, ef = e/100;
        n0 = z*z*pf*(1-pf)/(ef*ef);
        label = "比例估计（p = " + p + "%，e = ±" + e + " 个百分点）";
      }
    } else {
      var sd = val("ss-sd");
      if(sd === null || sd <= 0) errs.push("标准差要填大于 0 的数");
      if(e === null || e <= 0) errs.push("允许误差要填大于 0 的数（与标准差同单位）");
      if(!errs.length){
        n0 = Math.pow(z*sd/e, 2);
        label = "均值估计（σ = " + sd + "，e = ±" + e + "）";
      }
    }
    if(rr < 0 || rr >= 100) errs.push("无应答率填 0–99 之间");
    if(N !== null && N <= 0) errs.push("总体大小要么不填，要么填大于 0 的数");

    if(errs.length){
      out.hidden = false;
      out.innerHTML = '<p class="tool-bad">' + errs.join("；") + "</p>";
      return;
    }

    var n1 = n0 * deff;
    var n2 = n1, fpc = "";
    if(N !== null){
      n2 = n1 / (1 + (n1 - 1) / N);
      fpc = "；有限总体（N = " + N + "）校正后 " + n2.toFixed(1);
    }
    var nFinal = n2 / (1 - rr/100);
    var nCeil = Math.ceil(nFinal);
    var rec = Math.ceil(nCeil/10) * 10;

    var rows = [];
    rows.push("模型：" + label + "，置信水平 " + conf + "%，z = " + z);
    rows.push("n₀ = " + n0.toFixed(1) + (deff !== 1 ? "，× 设计效应 " + deff + " = " + n1.toFixed(1) : "") + fpc);
    rows.push("取整：至少 " + nCeil + " 份" + (rr > 0 ? "（已按 " + rr + "% 无应答预留）" : ""));
    rows.push("建议按十位向上取整：<b>" + rec + "</b> 份");

    out.hidden = false;
    out.innerHTML =
      '<p class="tool-sum">建议样本量：<b class="num">' + rec + "</b> 份</p>" +
      '<ul class="tool-list"><li>' + rows.join("</li><li>") + "</li></ul>" +
      '<p class="tool-note">按简单随机抽样、双侧正态近似计算。整群/多阶段/配额抽样请把设计效应调到 1.5–2 再算；要做组间比较，请用检验效能（power）公式，不是这里。</p>';
  });
})();

/* ---------- 工具 05：问卷效度自查 ---------- */
(function(){
  var run = document.getElementById("va-run");
  if(!run) return;
  var out = document.getElementById("va-out");
  function txt(b){ var l = b.closest("label"); return l ? l.textContent.replace(/\s+/g," ").trim() : ""; }
  run.addEventListener("click", function(){
    var boxes = Array.prototype.slice.call(document.querySelectorAll("input[type=checkbox]"))
      .filter(function(b){ return /^va-\d+$/.test(b.id); });
    var total = boxes.length, done = boxes.filter(function(b){ return b.checked; }).length;
    var missMust = boxes.filter(function(b){ return b.dataset.tier === "must" && !b.checked; });
    var missNice = boxes.filter(function(b){ return b.dataset.tier === "nice" && !b.checked; });
    var pct = total ? Math.round(done/total*100) : 0;
    var html = '<p class="tool-sum">已完成 <b>' + done + "/" + total + "</b>（" + pct + "%），"
      + (missMust.length ? '<span class="tool-bad">' + missMust.length + " 项必备未做</span>" : '<span class="tool-ok">必备项齐全</span>') + "</p>";
    if(missMust.length){
      html += '<ul class="tool-list">' + missMust.map(function(b){ return '<li class="tool-bad">✗ ' + txt(b) + "</li>"; }).join("") + "</ul>";
    }
    if(missNice.length){
      html += '<p class="tool-note">还可补：' + missNice.length + " 项（效标关联、共同方法偏差等），不补齐也能投，但要能回答评审的追问。</p>";
    }
    out.hidden = false; out.innerHTML = html;
  });
})();

/* ---------- 工具 06：Cronbach's α ---------- */
(function(){
  var run = document.getElementById("aa-run");
  if(!run) return;
  var area = document.getElementById("aa-data");
  var out = document.getElementById("aa-out");

  function variance(a){
    var n = a.length; if(n < 2) return 0;
    var m = a.reduce(function(x,y){return x+y;},0)/n;
    var s = a.reduce(function(x,y){return x+(y-m)*(y-m);},0);
    return s/(n-1);
  }
  function corr(a,b){
    var n = a.length;
    var ma = a.reduce(function(x,y){return x+y;},0)/n;
    var mb = b.reduce(function(x,y){return x+y;},0)/n;
    var num = 0, da = 0, db = 0;
    for(var i=0;i<n;i++){
      var x = a[i]-ma, y = b[i]-mb;
      num += x*y; da += x*x; db += y*y;
    }
    if(da === 0 || db === 0) return 0;
    return num/Math.sqrt(da*db);
  }
  function alpha(cols){
    var k = cols.length;
    if(k < 2) return NaN;
    var n = cols[0].length;
    var totals = [];
    for(var i=0;i<n;i++){
      var s = 0; for(var j=0;j<k;j++) s += cols[j][i];
      totals.push(s);
    }
    var sumVar = 0; for(var j2=0;j2<k;j2++) sumVar += variance(cols[j2]);
    var vt = variance(totals);
    if(vt === 0) return NaN;
    return k/(k-1) * (1 - sumVar/vt);
  }

  run.addEventListener("click", function(){
    var lines = (area.value || "").split(/\r?\n/).map(function(x){ return x.trim(); }).filter(function(x){ return x !== ""; });
    if(lines.length < 2){ out.hidden=false; out.innerHTML = '<p class="tool-bad">至少要有 2 行（2 位受访者）。</p>'; return; }
    var rows = [];
    for(var i=0;i<lines.length;i++){
      var parts = lines[i].split(/[,\t]+|\s+/).filter(function(x){ return x !== ""; });
      var nums = parts.map(Number);
      if(nums.some(function(v){ return !isFinite(v); })){ out.hidden=false; out.innerHTML = '<p class="tool-bad">第 ' + (i+1) + ' 行有不是数字的内容：' + lines[i].slice(0,40) + "</p>"; return; }
      rows.push(nums);
    }
    var k = rows[0].length;
    if(k < 2){ out.hidden=false; out.innerHTML = '<p class="tool-bad">至少要有 2 个题项（每行至少两列）。</p>'; return; }
    if(rows.some(function(r){ return r.length !== k; })){ out.hidden=false; out.innerHTML = '<p class="tool-bad">各行的列数不一致，请检查空格或漏填。</p>'; return; }

    var cols = [];
    for(var j=0;j<k;j++) cols.push(rows.map(function(r){ return r[j]; }));
    var a = alpha(cols);
    if(!isFinite(a)){ out.hidden=false; out.innerHTML = '<p class="tool-bad">数据没有变异（全是同一个分数），算不出 α。</p>'; return; }
    var band = a < 0.6 ? "不可接受" : a < 0.7 ? "勉强" : a < 0.8 ? "可接受" : a < 0.9 ? "良好" : "很好（注意题目冗余）";

    var trs = [];
    for(var j2=0;j2<k;j2++){
      var rest = [];
      for(var i2=0;i2<rows.length;i2++){
        var s = 0; for(var j3=0;j3<k;j3++){ if(j3 !== j2) s += rows[i2][j3]; }
        rest.push(s);
      }
      var r = corr(cols[j2], rest);
      var others = cols.filter(function(_, idx){ return idx !== j2; });
      var ad = k > 2 ? alpha(others) : NaN;
      trs.push('<tr><td>题 ' + (j2+1) + "</td><td>" + variance(cols[j2]).toFixed(2) + "</td><td>" + r.toFixed(2) + "</td><td>" + (isFinite(ad) ? ad.toFixed(3) : "—") + "</td></tr>");
    }
    var html = '<p class="tool-sum">Cronbach\'s α = <b class="num">' + a.toFixed(3) + "</b>（" + band + "）· " + k + " 题 × " + rows.length + " 人</p>"
      + '<div class="tool-tbl-wrap"><table class="spec-table"><thead><tr><th>题项</th><th>方差</th><th>校正题总相关</th><th>删除后 α</th></tr></thead><tbody>'
      + trs.join("") + "</tbody></table></div>"
      + '<p class="tool-note">题总相关低于 0.3 或「删除后 α」明显高于总 α 的题目，通常要考虑修改或删除（删题必须有理论理由，不能只为提高 α）。</p>';
    out.hidden = false; out.innerHTML = html;
  });
})();

/* ---------- 工具 07：开题检查表 ---------- */
(function(){
  var run = document.getElementById("pr-run");
  if(!run) return;
  var out = document.getElementById("pr-out");
  function txt(b){ var l = b.closest("label"); return l ? l.textContent.replace(/\s+/g," ").trim() : ""; }
  run.addEventListener("click", function(){
    var boxes = Array.prototype.slice.call(document.querySelectorAll("input[type=checkbox]"))
      .filter(function(b){ return /^pr-\d+$/.test(b.id); });
    var total = boxes.length, done = boxes.filter(function(b){ return b.checked; }).length;
    var missMust = boxes.filter(function(b){ return b.dataset.tier === "must" && !b.checked; });
    var missNice = boxes.filter(function(b){ return b.dataset.tier === "nice" && !b.checked; });
    var pct = total ? Math.round(done/total*100) : 0;
    var html = '<p class="tool-sum">完成 <b>' + done + "/" + total + "</b>（" + pct + "%）；"
      + (missMust.length ? '<span class="tool-bad">必备项缺 ' + missMust.length + " 条</span>" : '<span class="tool-ok">必备项都齐了</span>') + "</p>";
    if(missMust.length){
      html += '<ul class="tool-list">' + missMust.map(function(b){ return '<li class="tool-bad">✗ ' + txt(b) + "</li>"; }).join("") + "</ul>";
    }
    html += '<p class="tool-note">' + (missMust.length ? "先把必备项补上；这几条是评审最常追问的。" : "必备项已齐。接下来把「建议」项补齐，报告的完成度会明显不一样。")
      + (missNice.length ? " 尚有 " + missNice.length + " 条建议项未做。" : "") + "</p>";
    out.hidden = false; out.innerHTML = html;
  });
  var pr = document.getElementById("pr-print");
  if(pr) pr.addEventListener("click", function(){ window.print(); });
})();

/* ---------- 工具 08：文献综述矩阵 ---------- */
(function(){
  var run = document.getElementById("mx-run");
  if(!run) return;
  var area = document.getElementById("mx-data");
  var out = document.getElementById("mx-out");
  var last = [];
  var HEAD = ["作者","年份","研究问题","方法","主要结论","局限"];

  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function parse(){
    var lines = (area.value || "").split(/\r?\n/).map(function(x){ return x.trim(); }).filter(function(x){ return x !== ""; });
    var rows = [];
    for(var i=0;i<lines.length;i++){
      var parts = lines[i].indexOf("|") >= 0 ? lines[i].split("|") : lines[i].split("\t");
      parts = parts.map(function(x){ return x.trim(); });
      while(parts.length < 6) parts.push("");
      rows.push(parts.slice(0,6));
    }
    return rows;
  }
  run.addEventListener("click", function(){
    last = parse();
    if(!last.length){ out.hidden=false; out.innerHTML = '<p class="tool-bad">还没有条目。每行一条，用 | 分开六个字段。</p>'; return; }
    if(last.some(function(r){ return r.join("").trim() === ""; })){ out.hidden=false; out.innerHTML = '<p class="tool-bad">有空行或空条目，请删掉。</p>'; return; }
    var head = '<tr>' + HEAD.map(function(h){ return "<th>" + h + "</th>"; }).join("") + "</tr>";
    var body = last.map(function(r){ return "<tr>" + r.map(function(c){ return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("");
    out.hidden = false;
    out.innerHTML = '<p class="tool-sum">共 ' + last.length + ' 条</p><div class="tool-tbl-wrap"><table class="spec-table"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>";
  });

  var md = document.getElementById("mx-md");
  if(md) md.addEventListener("click", function(){
    if(!last.length) last = parse();
    var mdText = "| " + HEAD.join(" | ") + " |\n|" + HEAD.map(function(){ return "---"; }).join("|") + "|\n"
      + last.map(function(r){ return "| " + r.join(" | ") + " |"; }).join("\n");
    function done(){ var tip = document.createElement("p"); tip.className = "tool-note"; tip.textContent = "已复制 Markdown 表格。"; out.appendChild(tip); }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(mdText).then(done, function(){ fallback(); });
    } else fallback();
    function fallback(){
      var ta = document.createElement("textarea"); ta.value = mdText; document.body.appendChild(ta); ta.select();
      try{ document.execCommand("copy"); }catch(e){}
      document.body.removeChild(ta); done();
    }
  });

  var csv = document.getElementById("mx-csv");
  if(csv) csv.addEventListener("click", function(){
    if(!last.length) last = parse();
    function cell(x){ return '"' + String(x).replace(/"/g,'""') + '"'; }
    var text = "\ufeff" + [HEAD.map(cell).join(",")].concat(last.map(function(r){ return r.map(cell).join(","); })).join("\r\n");
    var blob = new Blob([text], {type:"text/csv;charset=utf-8"});
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a"); a.href = url; a.download = "文献矩阵.csv"; document.body.appendChild(a); a.click();
    setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
  });
})();

/* 勘误提交 */
(function(){
  var f=document.getElementById('errata-form'); if(!f) return;
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var m=f.querySelector('.errata-msg');
    var note=(f.querySelector('[name=note]')||{}).value||'';
    var contact=(f.querySelector('[name=contact]')||{}).value||'';
    m.textContent='提交中…';
    fetch('/api/errata',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({slug:f.dataset.slug,title:f.dataset.title,note:note.trim(),contact:contact.trim()})})
      .then(function(r){return r.json();})
      .then(function(d){ m.textContent=d.message||(d.ok?'已收到，谢谢。':'提交失败，请稍后再试。'); if(d.ok) f.reset(); })
      .catch(function(){ m.textContent='网络异常，请稍后再试。'; });
  });
})();


/* ===== tool 09 效应量换算 ===== */
(function(){
  var run = document.getElementById("es-run");
  if(!run) return;
  var kind = document.getElementById("es-kind");
  var val = document.getElementById("es-val");
  var dfel = document.getElementById("es-df");
  var out = document.getElementById("es-out");
  if(!kind || !val || !out) return;
  var dfwrap = document.getElementById("es-dfwrap");
  if(dfwrap){ kind.addEventListener("change", function(){ dfwrap.hidden = kind.value !== "t"; }); }

  function lgamma(x){
    var c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];
    var y=x, tmp=x+5.5; tmp -= (x+0.5)*Math.log(tmp);
    var ser=1.000000000190015;
    for(var j=0;j<6;j++){ y+=1; ser += c[j]/y; }
    return -tmp + Math.log(2.5066282746310005*ser/x);
  }
  function erf(x){
    var s = x<0 ? -1 : 1; x = Math.abs(x);
    var a1=0.254829592,a2=-0.284496736,a3=1.421413741,a4=-1.453152027,a5=1.061405429,p=0.3275911;
    var t = 1/(1+p*x);
    var y = 1 - (((((a5*t+a4)*t)+a3)*t+a2)*t+a1)*t*Math.exp(-x*x);
    return s*y;
  }
  function pnorm(x){ return 0.5*(1+erf(x/Math.SQRT2)); }

  run.addEventListener("click", function(){
    var k = kind.value || "d";
    var v = parseFloat(val.value);
    if(isNaN(v)){ out.hidden=false; out.innerHTML='<p class="tool-bad">请填一个数字。</p>'; return; }
    var d = NaN, note = "";
    if(k === "d"){ d = v; }
    else if(k === "r"){
      if(Math.abs(v) >= 1){ out.hidden=false; out.innerHTML='<p class="tool-bad">相关系数要在 −1 与 1 之间。</p>'; return; }
      d = 2*v/Math.sqrt(1-v*v);
    }
    else if(k === "or"){
      if(v <= 0){ out.hidden=false; out.innerHTML='<p class="tool-bad">比值比要大于 0。</p>'; return; }
      d = Math.log(v)*Math.sqrt(3)/Math.PI; note = "OR → d 用 Chinn（2000）近似：d = ln(OR)×√3/π，OR 须是「每增加一个单位」的比值比。";
    }
    else if(k === "eta"){
      if(v <= 0 || v >= 1){ out.hidden=false; out.innerHTML='<p class="tool-bad">η² 要在 0 与 1 之间。</p>'; return; }
      d = Math.sqrt(4*v/(1-v));
    }
    else if(k === "t"){
      var df = parseFloat((dfel && dfel.value) || "");
      if(isNaN(df) || df <= 0){ out.hidden=false; out.innerHTML='<p class="tool-bad">t 值要配一个大于 0 的 df。</p>'; return; }
      if(Math.abs(v) < 1e-12){ d = 0; }
      else { var r = v/Math.sqrt(v*v+df); d = 2*r/Math.sqrt(1-r*r); }
      note = "t → r → d：r = t/√(t²+df)，再按 d = 2r/√(1−r²) 换算，前提是两组样本量相等。";
    }
    else { return; }
    if(!isFinite(d)){ out.hidden=false; out.innerHTML='<p class="tool-bad">算不出来，请检查输入。</p>'; return; }
    var r = d/Math.sqrt(d*d+4);
    var orv = Math.exp(d*Math.PI/Math.sqrt(3));
    var eta = d*d/(d*d+4);
    var auc = pnorm(d/Math.SQRT2);
    var ad = Math.abs(d);
    var lvl = ad<0.2 ? "可忽略（<0.20）" : ad<0.5 ? "小（0.20–0.50）" : ad<0.8 ? "中（0.50–0.80）" : "大（≥0.80）";
    var rows = [
      ["Cohen's d", d.toFixed(3)],
      ["相关系数 r", r.toFixed(3)],
      ["方差解释 r²", (r*r*100).toFixed(1) + "%"],
      ["比值比 OR（近似）", orv.toFixed(3)],
      ["η²（组间方差占比）", eta.toFixed(3)],
      ["AUC / 优势概率 Φ(d/√2)", auc.toFixed(3)],
      ["d 的量级（Cohen 1988）", lvl]
    ];
    var h = '<p class="tool-sum">换算结果</p><div class="tool-tbl-wrap"><table class="spec-table"><thead><tr><th>指标</th><th>数值</th></tr></thead><tbody>';
    for(var i=0;i<rows.length;i++){ h += "<tr><td>"+rows[i][0]+"</td><td>"+rows[i][1]+"</td></tr>"; }
    h += "</tbody></table></div>";
    if(note) h += '<p class="tool-note-in">'+note+'</p>';
    h += '<p class="tool-note-in">量级参照：d 0.20 / 0.50 / 0.80、r 0.10 / 0.30 / 0.50、OR 1.5 / 2.5 / 4.3 为「小 / 中 / 大」的经验界，出自 Cohen（1988），是约定不是定律。</p>';
    out.hidden = false; out.innerHTML = h;
  });
})();

/* ===== tool 10 置信区间速算 ===== */
(function(){
  var bp = document.getElementById("ci-run-prop");
  var bm = document.getElementById("ci-run-mean");
  if(!bp && !bm) return;
  function lgamma(x){
    var c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];
    var y=x, tmp=x+5.5; tmp -= (x+0.5)*Math.log(tmp);
    var ser=1.000000000190015;
    for(var j=0;j<6;j++){ y+=1; ser += c[j]/y; }
    return -tmp + Math.log(2.5066282746310005*ser/x);
  }
  function betacf(a,b,x){
    var MAXIT=200, EPS=3e-14, FPMIN=1e-300;
    var qab=a+b, qap=a+1, qam=a-1;
    var c=1, d=1-qab*x/qap;
    if(Math.abs(d)<FPMIN) d=FPMIN;
    d=1/d; var h=d;
    for(var m=1;m<=MAXIT;m++){
      var m2=2*m;
      var aa=m*(b-m)*x/((qam+m2)*(a+m2));
      d=1+aa*d; if(Math.abs(d)<FPMIN) d=FPMIN;
      c=1+aa/c; if(Math.abs(c)<FPMIN) c=FPMIN;
      d=1/d; h*=d*c;
      aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));
      d=1+aa*d; if(Math.abs(d)<FPMIN) d=FPMIN;
      c=1+aa/c; if(Math.abs(c)<FPMIN) c=FPMIN;
      d=1/d; var del=d*c; h*=del;
      if(Math.abs(del-1)<EPS) break;
    }
    return h;
  }
  function betai(a,b,x){
    if(x<=0) return 0;
    if(x>=1) return 1;
    var bt = Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log(1-x));
    if(x < (a+1)/(a+b+2)) return bt*betacf(a,b,x)/a;
    return 1 - bt*betacf(b,a,1-x)/b;
  }
  function tcdf(t, df){
    var x = df/(df+t*t);
    var p = 0.5*betai(df/2, 0.5, x);
    return t>0 ? 1-p : p;
  }
  function tquant(q, df){
    if(q<=0.5) return -tquant(1-q, df);
    var lo=0, hi=1000, mid;
    for(var i=0;i<200;i++){
      mid=(lo+hi)/2;
      if(tcdf(mid,df) < q) lo=mid; else hi=mid;
    }
    return (lo+hi)/2;
  }
  function zq(level){ return level===0.9 ? 1.6449 : level===0.99 ? 2.5758 : 1.9600; }
  function num(id){ var el=document.getElementById(id); var v=parseFloat((el&&el.value)||""); return isNaN(v)?NaN:v; }

  if(bp){
    var outp = document.getElementById("ci-out-prop");
    bp.addEventListener("click", function(){
      var x = num("ci-px"), n = num("ci-pn");
      var lv = parseFloat((document.getElementById("ci-plevel")||{}).value || "0.95");
      if(isNaN(x)||isNaN(n)||n<=0||x<0||x>n){ outp.hidden=false; outp.innerHTML='<p class="tool-bad">请输入 0 ≤ x ≤ n 的整数。</p>'; return; }
      var p = x/n, z = zq(lv);
      var se = Math.sqrt(p*(1-p)/n);
      var wl = p - z*se, wh = p + z*se;
      var den = 1 + z*z/n;
      var cen = (p + z*z/(2*n))/den;
      var half = z*Math.sqrt(p*(1-p)/n + z*z/(4*n*n))/den;
      var wil = cen - half, wih = cen + half;
      var pct = Math.round(lv*100);
      var h = '<p class="tool-sum">比例 '+x+' / '+n+'　p̂ = '+(p*100).toFixed(2)+'%　'+pct+'% 置信区间</p><div class="tool-tbl-wrap"><table class="spec-table"><thead><tr><th>方法</th><th>下限</th><th>上限</th></tr></thead><tbody>';
      h += "<tr><td>Wald（p̂ ± z·SE）</td><td>"+(Math.max(0,wl)*100).toFixed(2)+"%</td><td>"+(Math.min(1,wh)*100).toFixed(2)+"%</td></tr>";
      h += "<tr><td>Wilson（推荐）</td><td>"+(wil*100).toFixed(2)+"%</td><td>"+(wih*100).toFixed(2)+"%</td></tr>";
      h += "</tbody></table></div>";
      h += '<p class="tool-note-in">z = '+z.toFixed(4)+'，SE = '+(se*100).toFixed(2)+' 个百分点。'+(p<0.1||p>0.9 ? "p̂ 靠近 0 或 1 时 Wald 区间会越界或过窄，宜看 Wilson。" : "")+"Wilson 区间不依赖正态近似，小样本、极端比例下更稳。</p>";
      outp.hidden=false; outp.innerHTML=h;
    });
  }
  if(bm){
    var outm = document.getElementById("ci-out-mean");
    bm.addEventListener("click", function(){
      var m = num("ci-mm"), sd = num("ci-msd"), n = num("ci-mn");
      var lv = parseFloat((document.getElementById("ci-mlevel")||{}).value || "0.95");
      if(isNaN(m)||isNaN(sd)||isNaN(n)||n<2||sd<0){ outm.hidden=false; outm.innerHTML='<p class="tool-bad">需要均值、标准差，以及 n ≥ 2。</p>'; return; }
      var df = n-1;
      var q = 1-(1-lv)/2;
      var t = tquant(q, df);
      var se = sd/Math.sqrt(n);
      var lo = m - t*se, hi = m + t*se;
      var pct = Math.round(lv*100);
      var h = '<p class="tool-sum">均值 '+m+'　n = '+n+'　'+pct+'% 置信区间</p><div class="tool-tbl-wrap"><table class="spec-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody>';
      h += "<tr><td>标准误 SE = sd/√n</td><td>"+se.toFixed(3)+"</td></tr>";
      h += "<tr><td>df</td><td>"+df+"</td></tr>";
      h += "<tr><td>t 临界值（双尾）</td><td>"+t.toFixed(3)+"</td></tr>";
      h += "<tr><td>区间</td><td>"+lo.toFixed(2)+" – "+hi.toFixed(2)+"</td></tr>";
      h += "</tbody></table></div>";
      h += '<p class="tool-note-in">区间是「如果重复抽样，'+pct+'% 的区间会盖住真值」，不是说真值有 '+pct+'% 概率落在里面。</p>';
      outm.hidden=false; outm.innerHTML=h;
    });
  }
})();

/* ===== tool 11 字数与阅读时长 ===== */
(function(){
  var btn = document.getElementById("wc-run");
  if(!btn) return;
  var area = document.getElementById("wc-text");
  var out = document.getElementById("wc-out");
  btn.addEventListener("click", function(){
    var raw = area.value || "";
    if(!raw.trim()){ out.hidden=false; out.innerHTML='<p class="tool-bad">先贴一段文字。</p>'; return; }
    var text = raw.replace(/\r/g,"");
    var noSpace = text.replace(/\s+/g,"");
    var zh = (text.match(/[\u4e00-\u9fff]/g)||[]).length;
    var zhPunct = (text.match(/[\u3000-\u303f\uff00-\uffef]/g)||[]).length;
    var words = (text.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)||[]).length;
    var paras = text.split(/\n+/).filter(function(x){ return x.trim(); }).length;
    var lines = text.split("\n").length;
    var mins = Math.max(1, Math.round(noSpace.length/400));
    function verdict(w, lo, hi, name){
      if(w < lo) return '<span class="tool-warn">'+name+'：'+w+' 字，还差 '+(lo-w)+' 字到下限 '+lo+'</span>';
      if(w > hi) return '<span class="tool-bad">'+name+'：'+w+' 字，超出上限 '+hi+' 字</span>';
      return '<span class="tool-ok">'+name+'：'+w+' 字，在 '+lo+'–'+hi+' 字以内 ✓</span>';
    }
    var h = '<p class="tool-sum">统计结果</p><div class="tool-tbl-wrap"><table class="spec-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody>';
    h += "<tr><td>站内口径字数（去空白含标点）</td><td>"+noSpace.length+"</td></tr>";
    h += "<tr><td>汉字</td><td>"+zh+"</td></tr>";
    h += "<tr><td>中文标点（全角）</td><td>"+zhPunct+"</td></tr>";
    h += "<tr><td>英文词 / 数字串</td><td>"+words+"</td></tr>";
    h += "<tr><td>字符（含空格）</td><td>"+text.length+"</td></tr>";
    h += "<tr><td>段落 / 行</td><td>"+paras+" / "+lines+"</td></tr>";
    h += "<tr><td>阅读时长（约 400 字/分钟）</td><td>"+mins+" 分钟</td></tr>";
    h += "</tbody></table></div>";
    h += '<p class="tool-sum" style="margin-top:14px">按《办刊说明》的体例档位</p><ul class="tool-list"><li>'+verdict(noSpace.length,3000,12000,"长文")+'</li><li>'+verdict(noSpace.length,1500,3000,"短评")+'</li></ul>';
    h += '<p class="tool-note-in">站内口径＝去掉所有空白后的字符数（标点计入），与站上文章显示的字数一致；不要把「汉字数」当成站内口径——两者会差一成左右。字数区间只是本站的投稿标准，不是学术界的通用标准。</p>';
    out.hidden=false; out.innerHTML=h;
  });
})();

/* ===== tool 12 t 检验 p 值速算 ===== */
(function(){
  var bi = document.getElementById("tt-run-ind");
  var bp = document.getElementById("tt-run-pair");
  if(!bi && !bp) return;
  function lgamma(x){
    var c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];
    var y=x, tmp=x+5.5; tmp -= (x+0.5)*Math.log(tmp);
    var ser=1.000000000190015;
    for(var j=0;j<6;j++){ y+=1; ser += c[j]/y; }
    return -tmp + Math.log(2.5066282746310005*ser/x);
  }
  function betacf(a,b,x){
    var MAXIT=200, EPS=3e-14, FPMIN=1e-300;
    var qab=a+b, qap=a+1, qam=a-1;
    var c=1, d=1-qab*x/qap;
    if(Math.abs(d)<FPMIN) d=FPMIN;
    d=1/d; var h=d;
    for(var m=1;m<=MAXIT;m++){
      var m2=2*m;
      var aa=m*(b-m)*x/((qam+m2)*(a+m2));
      d=1+aa*d; if(Math.abs(d)<FPMIN) d=FPMIN;
      c=1+aa/c; if(Math.abs(c)<FPMIN) c=FPMIN;
      d=1/d; h*=d*c;
      aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));
      d=1+aa*d; if(Math.abs(d)<FPMIN) d=FPMIN;
      c=1+aa/c; if(Math.abs(c)<FPMIN) c=FPMIN;
      d=1/d; var del=d*c; h*=del;
      if(Math.abs(del-1)<EPS) break;
    }
    return h;
  }
  function betai(a,b,x){
    if(x<=0) return 0;
    if(x>=1) return 1;
    var bt = Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log(1-x));
    if(x < (a+1)/(a+b+2)) return bt*betacf(a,b,x)/a;
    return 1 - bt*betacf(b,a,1-x)/b;
  }
  function tcdf(t, df){
    var x = df/(df+t*t);
    var p = 0.5*betai(df/2, 0.5, x);
    return t>0 ? 1-p : p;
  }
  function p2(t, df){ return 2*(1-tcdf(Math.abs(t), df)); }
  function tquant(q, df){
    if(q<=0.5) return -tquant(1-q, df);
    var lo=0, hi=1000, mid;
    for(var i=0;i<200;i++){ mid=(lo+hi)/2; if(tcdf(mid,df)<q) lo=mid; else hi=mid; }
    return (lo+hi)/2;
  }
  function num(id){ var el=document.getElementById(id); var v=parseFloat((el&&el.value)||""); return isNaN(v)?NaN:v; }
  function fmtp(p){
    if(p < 0.0001) return "< 0.0001";
    return p.toFixed(4);
  }
  if(bi){
    var outi = document.getElementById("tt-out-ind");
    bi.addEventListener("click", function(){
      var m1=num("tt-m1"), s1=num("tt-s1"), n1=num("tt-n1");
      var m2=num("tt-m2"), s2=num("tt-s2"), n2=num("tt-n2");
      if([m1,s1,n1,m2,s2,n2].some(function(v){ return isNaN(v); }) || n1<2 || n2<2 || s1<=0 || s2<=0){
        outi.hidden=false; outi.innerHTML='<p class="tool-bad">需要两组的均值、标准差，且 n ≥ 2、sd > 0。</p>'; return; }
      var df = n1+n2-2;
      var sp = Math.sqrt(((n1-1)*s1*s1 + (n2-1)*s2*s2)/df);
      var se = sp*Math.sqrt(1/n1 + 1/n2);
      var t = (m1-m2)/se;
      var p = p2(t, df);
      var d = (m1-m2)/sp;
      var tcrit = tquant(0.975, df);
      var diff = m1-m2;
      var lo = diff - tcrit*se, hi = diff + tcrit*se;
      var sig = p < 0.05 ? '<span class="tool-ok">p &lt; 0.05（双尾）</span>' : '<span class="tool-warn">p ≥ 0.05（双尾）</span>';
      var h = '<p class="tool-sum">独立样本 t 检验（假定两组方差齐）</p><div class="tool-tbl-wrap"><table class="spec-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody>';
      h += "<tr><td>均值差</td><td>"+diff.toFixed(3)+"</td></tr>";
      h += "<tr><td>合并标准差 s<sub>p</sub></td><td>"+sp.toFixed(3)+"</td></tr>";
      h += "<tr><td>差值标准误</td><td>"+se.toFixed(3)+"</td></tr>";
      h += "<tr><td>t</td><td>"+t.toFixed(3)+"</td></tr>";
      h += "<tr><td>df</td><td>"+df+"</td></tr>";
      h += "<tr><td>双尾 p</td><td>"+fmtp(p)+"</td></tr>";
      h += "<tr><td>判断</td><td>"+sig+"</td></tr>";
      h += "<tr><td>Cohen's d</td><td>"+d.toFixed(3)+"</td></tr>";
      h += "<tr><td>均值差的 95% CI</td><td>"+lo.toFixed(2)+" – "+hi.toFixed(2)+"</td></tr>";
      h += "</tbody></table></div>";
      h += '<p class="tool-note-in">单尾 p ≈ '+(p<0.0001? fmtp(p/2) : (p/2).toFixed(4))+'（双尾的一半）。这里用的是合并方差（假定方差齐）；方差明显不等时应用 Welch 校正，结果会略有不同。</p>';
      outi.hidden=false; outi.innerHTML=h;
    });
  }
  if(bp){
    var outp = document.getElementById("tt-out-pair");
    bp.addEventListener("click", function(){
      var md=num("tt-dm"), sd=num("tt-dsd"), n=num("tt-dn");
      if([md,sd,n].some(function(v){ return isNaN(v); }) || n<2 || sd<=0){
        outp.hidden=false; outp.innerHTML='<p class="tool-bad">需要差值均值、差值标准差，且 n ≥ 2、sd > 0。</p>'; return; }
      var df = n-1;
      var t = md/(sd/Math.sqrt(n));
      var p = p2(t, df);
      var d = md/sd;
      var sig = p < 0.05 ? '<span class="tool-ok">p &lt; 0.05（双尾）</span>' : '<span class="tool-warn">p ≥ 0.05（双尾）</span>';
      var h = '<p class="tool-sum">配对 t 检验</p><div class="tool-tbl-wrap"><table class="spec-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody>';
      h += "<tr><td>差值均值</td><td>"+md.toFixed(3)+"</td></tr>";
      h += "<tr><td>差值标准误</td><td>"+(sd/Math.sqrt(n)).toFixed(3)+"</td></tr>";
      h += "<tr><td>t</td><td>"+t.toFixed(3)+"</td></tr>";
      h += "<tr><td>df</td><td>"+df+"</td></tr>";
      h += "<tr><td>双尾 p</td><td>"+fmtp(p)+"</td></tr>";
      h += "<tr><td>判断</td><td>"+sig+"</td></tr>";
      h += "<tr><td>Cohen's d（配对）</td><td>"+d.toFixed(3)+"</td></tr>";
      h += "</tbody></table></div>";
      h += '<p class="tool-note-in">单尾 p ≈ '+(p<0.0001? fmtp(p/2) : (p/2).toFixed(4))+'。配对 d 用差值的标准差，和独立样本的 d 不可直接比较。</p>';
      outp.hidden=false; outp.innerHTML=h;
    });
  }
})();


/* ===== tool 13 参考文献批量整理 ===== */
(function(){
  var run = document.getElementById("bb-run");
  if(!run) return;
  var area = document.getElementById("bb-in");
  var out = document.getElementById("bb-out");
  var cur = {gbt:"", bib:"", ris:""};

  function eh(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }

  function parseVP(s){
    var vol="", num="", sp="", ep="";
    s = (s||"").trim();
    if(!s) return {vol:vol,num:num,sp:sp,ep:ep};
    var m = s.match(/^(\d+)?\s*[（(](\d+)[)）]\s*[:：]?\s*(.*)$/);
    if(m){ vol=m[1]||""; num=m[2]||""; s=(m[3]||"").trim(); }
    else {
      var m2 = s.match(/^(\d+)\s*[:：]\s*(.+)$/);
      if(m2){ vol=m2[1]; s=m2[2].trim(); }
      else if(/^[0-9A-Za-z]+$/.test(s) && s.length <= 4){ vol=s; s=""; }
    }
    if(s){
      var p = s.split(/[-–—]/);
      if(p.length >= 2){ sp=p[0].trim(); ep=p[1].trim(); }
      else sp = s.trim();
    }
    return {vol:vol,num:num,sp:sp,ep:ep};
  }

  run.addEventListener("click", function(){
    var lines = (area.value || "").split(/\r?\n/).map(function(x){ return x.trim(); }).filter(function(x){ return x !== ""; });
    if(!lines.length){ out.hidden=false; out.innerHTML = '<p class="tool-bad">先贴几行书目。</p>'; return; }
    var ok = 0, bad = 0, gbt = "", bib = "", ris = "";
    for(var i=0;i<lines.length;i++){
      var f = lines[i].split("|").map(function(x){ return x.trim(); });
      if(f.length < 4 || !f[0] || !f[1] || !f[2] || !f[3]){ bad++; continue; }
      var au=f[0], yr=f[1], ti=f[2], jo=f[3], vp=parseVP(f[4]||""), doi=(f[5]||"").replace(/^https?:\/\/(dx\.)?doi\.org\//i,"");
      var seq = ok + 1;
      ok++;
      var pages = vp.sp ? (vp.ep ? vp.sp + "-" + vp.ep : vp.sp) : "";
      var sep = /[.。]$/.test(au) ? " " : ". ";
      var g = au + sep + ti + "[J]. " + jo + ", " + yr + (vp.vol ? ", " + vp.vol : "") + (vp.num ? "(" + vp.num + ")" : "") + (pages ? ": " + pages : "") + ".";
      if(doi) g += " DOI: " + doi + ".";
      gbt += "〔" + seq + "〕" + g + "\n";
      var key = "ref" + seq + "-" + yr;
      var b = "@article{" + key + ",\n  author = {" + au + "},\n  title = {" + ti + "},\n  journal = {" + jo + "},\n  year = {" + yr + "}";
      if(vp.vol) b += ",\n  volume = {" + vp.vol + "}";
      if(vp.num) b += ",\n  number = {" + vp.num + "}";
      if(pages) b += ",\n  pages = {" + pages.replace("-", "--") + "}";
      if(doi) b += ",\n  doi = {" + doi + "}";
      bib += b + "\n}\n\n";
      var r = "TY  - JOUR\n";
      au.split(/\s*[;；]\s*/).forEach(function(a){ if(a) r += "AU  - " + a + "\n"; });
      r += "TI  - " + ti + "\nJO  - " + jo + "\nPY  - " + yr + "\n";
      if(vp.vol) r += "VL  - " + vp.vol + "\n";
      if(vp.num) r += "IS  - " + vp.num + "\n";
      if(vp.sp) r += "SP  - " + vp.sp + "\n";
      if(vp.ep) r += "EP  - " + vp.ep + "\n";
      if(doi) r += "DO  - " + doi + "\n";
      r += "ER  - \n\n";
      ris += r;
    }
    if(!ok){ out.hidden=false; out.innerHTML = '<p class="tool-bad">没有一行能被识别。每行至少要有 4 段：作者 | 年份 | 题名 | 刊名。</p>'; return; }
    cur = {gbt:gbt.replace(/\n$/,""), bib:bib.replace(/\n+$/,""), ris:ris.replace(/\n+$/,"")};
    var h = '<p class="tool-sum">整理出 ' + ok + ' 条' + (bad ? '（跳过 ' + bad + ' 行：字段不足 4 段）' : '') + '</p>';
    h += '<h3 class="tool-h3">GB/T 7714-2015（顺序编码）</h3><div class="tool-actions"><button type="button" class="btn" data-copy="gbt">复制 GB/T 7714</button></div><pre class="tool-pre">' + eh(cur.gbt) + '</pre>';
    h += '<h3 class="tool-h3">BibTeX</h3><div class="tool-actions"><button type="button" class="btn" data-copy="bib">复制 BibTeX</button></div><pre class="tool-pre">' + eh(cur.bib) + '</pre>';
    h += '<h3 class="tool-h3">RIS</h3><div class="tool-actions"><button type="button" class="btn" data-copy="ris">复制 RIS</button></div><pre class="tool-pre">' + eh(cur.ris) + '</pre>';
    out.hidden = false; out.innerHTML = h;
  });

  out.addEventListener("click", function(e){
    var b = e.target && e.target.closest ? e.target.closest("button[data-copy]") : null;
    if(!b) return;
    var k = b.getAttribute("data-copy");
    var text = cur[k] || "";
    function done(){ b.textContent = "已复制 ✓"; setTimeout(function(){ b.textContent = b.getAttribute("data-copy") === "gbt" ? "复制 GB/T 7714" : (b.getAttribute("data-copy") === "bib" ? "复制 BibTeX" : "复制 RIS"); }, 1600); }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
    function fallback(){
      var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch(err) {}
      document.body.removeChild(ta); done();
    }
  });
})();


/* 读完率：滚到全文 70% 时记一次（不记 IP、不记 UA、不种 cookie） */
(function(){
  if(!document.querySelector(".art-head")) return;
  var slug=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");
  if(!/^[a-z0-9-]{1,40}$/.test(slug)) return;
  var K="rwzj_read_"+slug;
  try{ if(sessionStorage.getItem(K)) return; }catch(e){}
  var sent=false;
  function check(){
    if(sent) return;
    var de=document.documentElement, b=document.body;
    var h=Math.max(b.scrollHeight, de.scrollHeight)-window.innerHeight;
    if(h<=0) return;
    var y=window.pageYOffset||de.scrollTop||0;
    if(y/h>=0.7){
      sent=true;
      try{ sessionStorage.setItem(K,"1"); }catch(e){}
      try{ fetch("/api/hit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug:slug,read:true}),keepalive:true}).catch(function(){}); }catch(e){}
    }
  }
  window.addEventListener("scroll", check, {passive:true});
  setTimeout(check, 800);
})();

/* 2026-12-27 站内搜索词匿名计数：只记词与有无结果，不记 IP（服务端 /api/q 也不存 IP） */
(function(){
  var inp=document.getElementById("search-input"),box=document.getElementById("search-results");
  if(!inp||!box)return;
  var tm=null;
  inp.addEventListener("input",function(){
    clearTimeout(tm);
    var q=inp.value.replace(/\s+/g," ").trim();
    if(q.length<2)return;
    tm=setTimeout(function(){
      if(inp.value.replace(/\s+/g," ").trim()!==q)return;
      try{
        var seen=[];
        try{seen=JSON.parse(sessionStorage.getItem("rwzj_qlog")||"[]");}catch(e){seen=[];}
        if(seen.indexOf(q)>-1)return;
        seen.push(q);sessionStorage.setItem("rwzj_qlog",JSON.stringify(seen.slice(-12)));
      }catch(e){}
      var zero=!!box.querySelector(".search-empty");
      try{fetch("/api/q",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({q:q,zero:zero}),keepalive:true});}catch(e){}
    },2200);
  });
})();
