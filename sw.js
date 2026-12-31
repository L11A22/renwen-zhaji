/* 人文札记 · 离线缓存
   策略：
   - 页面导航：网络优先，失败回退缓存（ignoreSearch）
   - 静态资源：严格匹配缓存（带 ?v= 的 URL 各自独立，保证换版即生效）
              未命中走网络并写入缓存；网络失败时才用 ignoreSearch 兜底（离线可用优先）
   每次发布 build.py 会自动把版本号 +1
*/
var CACHE="rwzj-v477";
var CORE=["./","./index.html","./style.css","./app.js","./data.js","./manifest.webmanifest","./icon.svg"];

self.addEventListener("install",function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return Promise.all(CORE.map(function(u){
        // cache:"reload" 强制绕过 HTTP 缓存，确保预缓存的是本次构建的版本
        return fetch(u,{cache:"reload"}).then(function(res){
          if(res && res.ok) return c.put(u,res);
        }).catch(function(){});
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});
self.addEventListener("message",function(e){
  if(e.data==="skip") self.skipWaiting();
  if(e.data==="prefetch") e.waitUntil(prefetchAll(e.source));
});

/* 后台把全站文章灌进缓存，实现完整离线阅读。
   逐个补缺、限速 40ms，已缓存的跳过，可重复触发不重复下载。 */
function prefetchAll(src){
  function msg(d){ try{ if(src && src.postMessage) src.postMessage(d); }catch(e){} }
  return fetch("/offline.json",{cache:"no-store"})
    .then(function(r){ return r.ok ? r.json() : {urls:[]}; })
    .then(function(m){
      var list = m.urls || [], i = 0;
      return caches.open(CACHE).then(function(c){
        function step(){
          if(i >= list.length){ msg({type:"rwzj-prefetch",done:i,total:list.length,finished:true}); return Promise.resolve(); }
          var u = list[i++];
          return c.match(u).then(function(hit){
            if(hit) return null;
            return fetch(u,{cache:"reload"}).then(function(res){
              if(res && res.ok) return c.put(u,res);
            }).catch(function(){});
          }).then(function(){
            if(i % 8 === 0) msg({type:"rwzj-prefetch",done:i,total:list.length});
            return new Promise(function(r){ setTimeout(r,40); });
          }).then(step);
        }
        return step();
      });
    })
    .catch(function(){});
}
self.addEventListener("activate",function(e){
  e.waitUntil(
    caches.keys().then(function(ks){
      return Promise.all(ks.map(function(k){ if(k!==CACHE) return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener("fetch",function(e){
  var r=e.request;
  if(r.method!=="GET") return;
  var u;
  try{ u=new URL(r.url); }catch(err){ return; }
  if(u.origin!==location.origin) return;
  // 素材库（需登录的后台工具）一律走网络，绝不缓存
  if(u.pathname==="/notes" || u.pathname.indexOf("/notes/")===0) return;

  if(r.mode==="navigate"){
    e.respondWith(
      fetch(r).then(function(res){
        var cp=res.clone();
        caches.open(CACHE).then(function(c){ c.put(r,cp); });
        return res;
      }).catch(function(){
        return caches.match(r,{ignoreSearch:true}).then(function(m){
          return m || caches.match("./index.html",{ignoreSearch:true});
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(r).then(function(m){
      if(m) return m;
      return fetch(r).then(function(res){
        if(res && res.ok){
          var cp=res.clone();
          caches.open(CACHE).then(function(c){ c.put(r,cp); });
        }
        return res;
      }).catch(function(){
        // 离线兜底：同名资源任意版本，好过没有样式
        return caches.match(r,{ignoreSearch:true});
      });
    })
  );
});
