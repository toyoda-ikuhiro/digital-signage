// InCopy で校正した名前と説明を 背景画カタログ.indd に反映し、見本（JPG・PDF）を書き出す
// あわせて名前と説明を build/scene_labels.json に書き出す（node build/scene_labels.js でサイネージ本体の「絵がら」の名前に入る）
#target indesign
var ROOT = File($.fileName).parent.fsName;
var NAME = "背景画カタログ";
app.scriptPreferences.userInteractionLevel = UserInteractionLevels.NEVER_INTERACT;
var d; try { d = app.documents.itemByName(NAME + ".indd"); d.name; } catch(e){ d = app.open(File(ROOT + "/" + NAME + ".indd"), false); }
var upd = 0, miss = [], over = [];
for (var i=0;i<d.links.length;i++){
  var L = d.links[i];
  if (L.status == LinkStatus.LINK_OUT_OF_DATE){ try { L.update(); upd++; } catch(e){ miss.push(L.name + ": " + e.message); } }
  else if (L.status == LinkStatus.LINK_MISSING) miss.push("リンク切れ " + L.name);
}
var labels = {}, keys = [];
for (var s=0;s<d.stories.length;s++){
  var st = d.stories[s], tc = st.textContainers; if (!tc.length) continue;
  try { if (tc[tc.length-1].overflows) over.push(st.contents.substr(0,12)); } catch(e){}
  var m = /^(name|desc):(.+)$/.exec(tc[0].label); if (!m) continue;
  if (!labels[m[2]]){ labels[m[2]] = {}; keys.push(m[2]); }
  labels[m[2]][m[1]] = st.contents.replace(/[\r\n]+/g, " ");
}
d.save();
for (var p = 0; p < d.pages.length; p++){
  with (app.jpegExportPreferences){ jpegExportRange = ExportRangeOrAllPages.EXPORT_RANGE; pageString = String(p + 1); exportingSpread = false; exportResolution = 72; jpegQuality = JPEGOptionsQuality.MAXIMUM; antiAlias = true; }
  d.exportFile(ExportFormat.JPG, File(ROOT + "/デザイン見本/背景画カタログ_" + (p + 1) + ".jpg"), false);
}
try { d.exportFile(ExportFormat.PDF_TYPE, File(ROOT + "/デザイン見本/背景画カタログ.pdf"), false, app.pdfExportPresets.item("[高品質印刷]")); }
catch(e){ try { d.exportFile(ExportFormat.PDF_TYPE, File(ROOT + "/デザイン見本/背景画カタログ.pdf"), false); } catch(e2){ miss.push("PDF: " + e2.message); } }
function q(s){ return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"'; }
var js = []; for (var k=0;k<keys.length;k++) js.push(q(keys[k]) + ":{\"name\":" + q(labels[keys[k]].name || "") + ",\"desc\":" + q(labels[keys[k]].desc || "") + "}");
var out = File(ROOT + "/build/scene_labels.json"); out.encoding = "UTF-8"; out.lineFeed = "Unix"; out.open("w"); out.write("{" + js.join(",\n") + "}\n"); out.close();
"OK 更新したリンク=" + upd + " 絵がら=" + keys.length + (miss.length ? "\n問題: " + miss.join(" / ") : "") + (over.length ? "\nあふれ: " + over.join(" / ") : "");
