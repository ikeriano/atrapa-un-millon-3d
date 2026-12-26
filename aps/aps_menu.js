/* AntenaPlayStation 🆕 INVENTADO – integrado limpiamente en el menú v2.0 (sin botón flotante abajo) */
(function(){
 function boot(){
  if(!window.AntenaPS)return;
  AntenaPS.init({
    base:'aps/',
    game:document.title||'Atrapa un millón 3D',
    hooks:{
      canPlay:function(){return false},
      play:function(){return Promise.resolve()},
      stop:function(){},
      onClose:function(){}
    }
  });
  var existing=document.getElementById('apsMenuBtn');
  if(existing){
    existing.onclick=function(e){e.stopPropagation();AntenaPS.open();};
    return;
  }
  // Si el menú v2 aún no se montó, espera un instante sin crear nunca botón flotante abajo
  setTimeout(boot,250);
 }
 if(document.readyState==='complete')setTimeout(boot,350);else window.addEventListener('load',function(){setTimeout(boot,350)});
})();
