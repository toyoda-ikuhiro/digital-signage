// 図版/svg を作り直したあと、サイネージ本体（../デジタルサイネージ.html）の中の図版データ（const ART=…）を入れかえる
const fs=require("fs"),path=require("path");
require("./embed.js");
const file=path.resolve(__dirname,"..","..","デジタルサイネージ.html");
let h=fs.readFileSync(file,"utf8");
const art=fs.readFileSync(path.join(__dirname,"art.json"),"utf8").trim();
const re=/^const ART=.*;$/m;
if(!re.test(h))throw new Error("const ART= の行が見つかりません");
h=h.replace(re,()=>"const ART="+art+";");
fs.writeFileSync(file,h);
console.log("図版データを入れかえました:",file);
