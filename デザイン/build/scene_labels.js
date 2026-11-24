// 背景画カタログ（InDesign＋InCopy）で決めた絵がらの名前と説明を、サイネージ本体の SCENES に入れる
const fs=require("fs"),path=require("path");
const file=path.resolve(__dirname,"..","..","デジタルサイネージ.html");
const L=JSON.parse(fs.readFileSync(path.join(__dirname,"scene_labels.json"),"utf8"));
let h=fs.readFileSync(file,"utf8");
const head="  none:{label:'なし'},\n  season:{label:'季節で自動（春・夏・秋・冬）',desc:'月に合わせて春・夏・秋・冬の絵に自動で変わります。'},\n";
const esc=s=>String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'");
const body=Object.keys(L).map(k=>"  "+k+":{label:'"+esc(L[k].name)+"',desc:'"+esc(L[k].desc)+"'}").join(",\n");
const re=/const SCENES=\{[\s\S]*?\n\};/;
if(!re.test(h))throw new Error("const SCENES が見つかりません");
h=h.replace(re,()=>"const SCENES={   // 名前と説明は デザイン/背景画カタログ（InDesign・InCopy）から build/scene_labels.js で入れる\n"+head+body+"\n};");
fs.writeFileSync(file,h);
console.log("絵がら "+Object.keys(L).length+" 種の名前を入れました");
