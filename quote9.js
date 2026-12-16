(function(){
  "use strict";
  var d=document;
  var chips=[].slice.call(d.querySelectorAll('input[name="line_choice"][data-key]'));
  if(chips.length){
    var raw="";try{raw=new URLSearchParams(location.search).get("line")||new URLSearchParams(location.search).get("type")||""}catch(e){}
    if(/^[a-z0-9-]{1,40}$/.test(raw)){
      var hit=null;
      for(var i=0;i<chips.length;i++){if(chips[i].getAttribute("data-key")===raw){hit=chips[i];break}}
      if(!hit){for(var j=0;j<chips.length;j++){var al=(chips[j].getAttribute("data-alias")||"").split(/\s+/);if(al.indexOf(raw)!==-1){hit=chips[j];break}}}
      if(hit)hit.checked=true;
    }
  }
  var dlg=d.getElementById("r9-cb-dialog");
  if(!dlg)return;
  var opener=null;
  function focusables(){return [].slice.call(dlg.querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select:not([disabled]),textarea:not([disabled])')).filter(function(el){if(el.closest('[aria-hidden="true"]')||el.tabIndex<0)return false;var r=el.getBoundingClientRect();return r.width>1&&r.height>1})}
  function open(btn){
    opener=btn||null;
    if(typeof dlg.showModal==="function"){dlg.showModal()}else{dlg.setAttribute("open","")}
    d.documentElement.classList.add("r9-dialog-open");
    var f=dlg.querySelector('input[name="name"]');if(f)setTimeout(function(){f.focus()},30);
  }
  function close(){
    if(typeof dlg.close==="function"&&dlg.open){dlg.close()}else{dlg.removeAttribute("open")}
  }
  dlg.addEventListener("close",function(){d.documentElement.classList.remove("r9-dialog-open");if(opener&&opener.focus)opener.focus()});
  d.querySelectorAll("[data-r9-callback]").forEach(function(b){b.addEventListener("click",function(e){e.preventDefault();open(b)})});
  dlg.querySelectorAll("[data-r9-close]").forEach(function(b){b.addEventListener("click",close)});
  dlg.addEventListener("click",function(e){if(e.target===dlg)close()});
  d.addEventListener("focusin",function(e){if(dlg.open&&!dlg.contains(e.target)){var f=focusables();if(f.length)f[0].focus()}});
  d.addEventListener("keydown",function(e){ if(!dlg.open)return;
    if(e.key==="Escape"){e.preventDefault();close();return}
    if(e.key!=="Tab")return;
    var f=focusables();if(!f.length)return;
    var first=f[0],last=f[f.length-1];
    if(e.shiftKey&&(d.activeElement===first||!dlg.contains(d.activeElement))){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&(d.activeElement===last||!dlg.contains(d.activeElement))){e.preventDefault();first.focus()}
  });
  if(location.hash==="#call-back"){var b=d.querySelector("[data-r9-callback]");open(b)}
})();
