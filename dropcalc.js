/*
 DropCalc - Commands (English)

 This header lists the useful commands provided by this module.

 Commands:
 - /dropcalc <base%> [magicFind] [lootingLevel]
     Example: /dropcalc 1 388 5
     Description: Calculate and print final estimated drop chance from a base chance (percent), Magic Find (MF), and Looting level (0-5).

 - /dc <base%> [mf] [loot]
     Short alias for /dropcalc.
     Examples:
         /dc 1 388 5        -> prints Base, MF, Looting and final percent
         /dc show           -> prints current stored state and calculated percent
         /dc set base 2.5   -> set base to 2.5%

 - /dcset <base|mf|loot> <value>
     Set a specific stored value. e.g. /dcset loot 3

 - /dcinc <base|mf|loot> [amount]
     Increment a stored value. Defaults: base +0.1, mf +10, loot +1 (clamped 0..5)

 - /dcdec <base|mf|loot> [amount]
     Decrement a stored value. Defaults mirror /dcinc.

 - /dcreset
     Reset stored state to base=1, mf=0, loot=0.

 - /dcvisual
     Show a small textual visual panel in chat (bar + values).

 Notes:
 - Looting level is clamped between 0 and 5.
 - parse accepts percent signs and commas (e.g. 1%, 1,5).
 - To change the calculation formula, edit `dropcalc_module.js` (computeFinalPercent).
*/

// Minimal dropcalc main (no GUI)
var DropCalc = null;
try{
    DropCalc = require('./dropcalc_module');
}catch(e){
    try{ ChatLib.chat('&c[DropCalc] impossible de charger le module: ' + e); }catch(err){}
}

function parseNumber(str){
    if (str === null || typeof str === 'undefined') return NaN;
    var s = str.toString().replace('%','').replace(/,/g, '.');
    return parseFloat(s);
}

function calcAndPrint(base, mf, loot){
    if (!DropCalc) return ChatLib.chat('&c[DropCalc] module non chargé.');
    if (isNaN(base)) return ChatLib.chat('&cBase invalide');
    mf = isNaN(mf) ? 0 : mf;
    loot = isNaN(loot) ? 0 : parseInt(loot);
    if (loot > 5) loot = 5;
    if (loot < 0) loot = 0;
    var finalPercent = DropCalc.computeFinalPercent(base, mf, loot);
    ChatLib.chat('&6DropCalc &7— Base: &e' + base + '% &7| MF: &e' + mf + ' &7| Looting: &e' + loot);
    ChatLib.chat('&aTaux final estimé: &e' + DropCalc.formatNum(finalPercent) + '%');
}

function applySet(key, val){
    if (!DropCalc) return ChatLib.chat('&cModule non chargé');
    if (isNaN(val)) return ChatLib.chat('&cValeur invalide');
    if (key === 'base'){
        DropCalc.state.base = val;
    }else if (key === 'mf'){
        DropCalc.state.mf = val;
    }else if (key === 'loot' || key === 'looting'){
        var lv = parseInt(val);
        if (lv < 0) lv = 0; if (lv > 5) lv = 5;
        DropCalc.state.loot = lv;
    }else{
        return ChatLib.chat('&cClé inconnue. Utilisez base, mf ou loot.');
    }
    ChatLib.chat('&aValeur mise à jour: &e' + key + ' = ' + val);
}

function openVisual(){
    if (!DropCalc) return ChatLib.chat('&cModule non chargé');
    var s = DropCalc.state;
    var finalPercent = DropCalc.computeFinalPercent(s.base, s.mf, s.loot);
    var barWidth = 30;
    var pctForBar = Math.max(0, Math.min(100, finalPercent));
    var filled = Math.round((pctForBar / 100) * barWidth);
    var empty = barWidth - filled;
    var bar = '§a' + '█'.repeat(filled) + '§7' + '░'.repeat(empty);
    ChatLib.chat('§6DropCalc — Base: §e' + s.base + '% §7| MF: §e' + s.mf + ' §7| Loot: §e' + s.loot);
    ChatLib.chat('§7Taux final estimé: §e' + DropCalc.formatNum(finalPercent) + '%  ' + bar);
}

// Commands
register('command', function(){
    var args = Array.prototype.slice.call(arguments);
    if (!args || args.length === 0){
        ChatLib.chat('&e/dropcalc <base%> [magicFind] [lootingLevel]');
        return;
    }
    var base = parseNumber(args[0]);
    var mf = args.length > 1 ? parseNumber(args[1]) : 0;
    var loot = args.length > 2 ? parseNumber(args[2]) : 0;
    calcAndPrint(base, mf, loot);
}).setName('dropcalc');

register('command', function(){
    var args = Array.prototype.slice.call(arguments);
    if (!args || args.length === 0){
        ChatLib.chat('&e/dc <base%> [mf] [loot]  |  /dc show  |  /dc set <base|mf|loot> <val>');
        return;
    }
    var cmd = args[0].toString().toLowerCase();
    if (cmd === 'show'){
        var s = DropCalc && DropCalc.state ? DropCalc.state : {base:0,mf:0,loot:0};
        calcAndPrint(s.base, s.mf, s.loot);
        return;
    }
    if (cmd === 'set'){
        if (args.length < 3) return ChatLib.chat('&cUsage: &e/dc set <base|mf|loot> <val>');
        var key = args[1].toString().toLowerCase();
        var val = parseNumber(args[2]);
        applySet(key, val);
        return;
    }
    // else try to parse as numbers: /dc 1 388 5
    var maybeNum = parseNumber(args[0]);
    if (!isNaN(maybeNum)){
        var base = maybeNum;
        var mf = args.length > 1 ? parseNumber(args[1]) : 0;
        var loot = args.length > 2 ? parseNumber(args[2]) : 0;
        calcAndPrint(base, mf, loot);
        return;
    }
    ChatLib.chat('&cCommande inconnue. Voir /dc');
}).setName('dc');

register('command', function(){
    var args = Array.prototype.slice.call(arguments);
    if (!args || args.length < 2){
        ChatLib.chat('&cUsage: &e/dcset <base|mf|loot> <val>');
        return;
    }
    var key = args[0].toString().toLowerCase();
    var val = parseNumber(args[1]);
    applySet(key, val);
}).setName('dcset');

register('command', function(){
    var args = Array.prototype.slice.call(arguments);
    if (!args || args.length < 1){
        ChatLib.chat('&cUsage: &e/dcinc <base|mf|loot> [amount]');
        return;
    }
    var key = args[0].toString().toLowerCase();
    var amt = args.length > 1 ? parseNumber(args[1]) : null;
    if (!DropCalc) return ChatLib.chat('&cModule non chargé');
    var s = DropCalc.state;
    if (key === 'base'){
        var inc = (amt !== null && !isNaN(amt)) ? amt : 0.1;
        s.base = Math.round((s.base + inc) * 10000) / 10000;
    }else if (key === 'mf'){
        var inc = (amt !== null && !isNaN(amt)) ? amt : 10;
        s.mf = s.mf + inc;
    }else if (key === 'loot'){
        var inc = (amt !== null && !isNaN(amt)) ? parseInt(amt) : 1;
        s.loot = Math.max(0, Math.min(5, s.loot + inc));
    }else return ChatLib.chat('&cClé inconnue. Utilisez base, mf ou loot.');
    ChatLib.chat('&aValeur mise à jour: &e' + key + ' = ' + (key === 'base' ? s.base : (key === 'mf' ? s.mf : s.loot)));
}).setName('dcinc');

register('command', function(){
    var args = Array.prototype.slice.call(arguments);
    if (!args || args.length < 1){
        ChatLib.chat('&cUsage: &e/dcdec <base|mf|loot> [amount]');
        return;
    }
    var key = args[0].toString().toLowerCase();
    var amt = args.length > 1 ? parseNumber(args[1]) : null;
    if (!DropCalc) return ChatLib.chat('&cModule non chargé');
    var s = DropCalc.state;
    if (key === 'base'){
        var dec = (amt !== null && !isNaN(amt)) ? amt : 0.1;
        s.base = Math.round((s.base - dec) * 10000) / 10000;
    }else if (key === 'mf'){
        var dec = (amt !== null && !isNaN(amt)) ? amt : 10;
        s.mf = s.mf - dec;
    }else if (key === 'loot'){
        var dec = (amt !== null && !isNaN(amt)) ? parseInt(amt) : 1;
        s.loot = Math.max(0, Math.min(5, s.loot - dec));
    }else return ChatLib.chat('&cClé inconnue. Utilisez base, mf ou loot.');
    ChatLib.chat('&aValeur mise à jour: &e' + key + ' = ' + (key === 'base' ? s.base : (key === 'mf' ? s.mf : s.loot)));
}).setName('dcdec');

register('command', function(){
    if (!DropCalc) return ChatLib.chat('&cModule non chargé');
    try{
        DropCalc.state.base = 1;
        DropCalc.state.mf = 0;
        DropCalc.state.loot = 0;
        ChatLib.chat('&a[DropCalc] Valeurs réinitialisées: base=1, mf=0, loot=0');
    }catch(e){ ChatLib.chat('&c[DropCalc] Impossible de réinitialiser: ' + e); }
}).setName('dcreset');

register('command', function(){ openVisual(); }).setName('dcvisual');

try{ ChatLib.chat('&a[DropCalc] module chargé. Utilisez /dc ou /dropcalc.'); }catch(e){}
