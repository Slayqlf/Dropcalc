// Module DropCalc - logique réutilisable
// Compatible ES5 / ChatTriggers

var DropCalc = {};

DropCalc.formatNum = function(n) {
    var s = (Math.round(n * 10000) / 10000).toString();
    if (s.indexOf('.') === -1) return s;
    s = s.replace(/(?:\.0+|0+)$/, '');
    return s;
};

DropCalc.computeFinalPercent = function(basePercent, magicFind, lootingLevel){
    if (lootingLevel > 5) lootingLevel = 5;
    if (lootingLevel < 0) lootingLevel = 0;
    return basePercent * (1 + magicFind / 100) * (1 + 0.15 * lootingLevel);
};

// state defaults (utiles pour le menu)
DropCalc.state = {
    base: 1.0,
    mf: 0,
    loot: 0
};

module.exports = DropCalc;
