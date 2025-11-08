// module.js - entry point used by ChatTriggers' module loader
try{
    try{ console.log('[DropCalc module.js] starting loader...'); }catch(err){}
    ChatLib.chat("&a[DropCalc module.js] starting loader...");
    require('./dropcalc.js');
    try{ console.log('[DropCalc module.js] loader executed'); }catch(err){}
    ChatLib.chat("&a[DropCalc module.js] loader executed");
}catch(e){
    try{ ChatLib.chat("&c[DropCalc module.js] failed to load: " + e + " (see console)"); }catch(err){}
    try{ console.log('[DropCalc module.js] error', e); }catch(err){}
    try{ console.log('[DropCalc module.js] stack:', e.stack || e); }catch(err){}
}
