(function(){try{var K="si_attr",s=sessionStorage,a;try{a=JSON.parse(s.getItem(K)||"null")}catch(e){a=null}
var q=new URLSearchParams(location.search),g=function(k){return(q.get(k)||"").slice(0,120)};
var ck=g("gclid")?"gclid: "+g("gclid"):g("gbraid")?"gbraid: "+g("gbraid"):g("wbraid")?"wbraid: "+g("wbraid"):"";
var ref="";try{var r=document.referrer&&new URL(document.referrer);if(r&&r.hostname!==location.hostname)ref=r.href.slice(0,300)}catch(e){}
if(!a||ck||g("utm_source")){var src;
if(g("utm_source"))src=[g("utm_source"),g("utm_medium"),g("utm_campaign")].filter(Boolean).join(" / ");
else if(ck)src="Google Ads";
else if(ref){var h=new URL(ref).hostname.replace(/^www\./,"");src=/google\./.test(h)?"Google organic":/chatgpt|openai|perplexity|gemini|copilot|claude/.test(h)?"AI assistant: "+h:"Referral: "+h}
else src="Direct";
a={source:src,landing:(location.pathname+location.search).slice(0,300),referrer:ref,click:ck};try{s.setItem(K,JSON.stringify(a))}catch(e){}}
document.querySelectorAll("input[data-attr]").forEach(function(el){var v=a[el.getAttribute("data-attr")];if(v)el.value=v})}catch(e){}})();
