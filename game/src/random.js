// Mulberry32: a compact, reproducible 32-bit generator.
{
function random(seed) { let a=seed>>>0; return ()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;}; }
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
Object.assign(globalThis.AstralModules,{random,distance});
}
