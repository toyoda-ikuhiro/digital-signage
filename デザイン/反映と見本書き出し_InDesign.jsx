// InCopy で直した原稿を .indd に反映し、デザイン見本（JPG）を書き出し直す
#target indesign
var ROOT = File($.fileName).parent.fsName;
var NAME = "サイネージ画面デザイン";
app.scriptPreferences.userInteractionLevel = UserInteractionLevels.NEVER_INTERACT;
var d; try { d = app.documents.itemByName(NAME + ".indd"); d.name; } catch(e){ d = app.open(File(ROOT + "/" + NAME + ".indd")); }
var upd = 0, miss = [], over = [];
for (var i=0;i<d.links.length;i++){
  var L = d.links[i];
  if (L.status == LinkStatus.LINK_OUT_OF_DATE){ try { L.update(); upd++; } catch(e){ miss.push(L.name + ": " + e.message); } }
  else if (L.status == LinkStatus.LINK_MISSING) miss.push("リンク切れ " + L.name);
}
for (var s=0;s<d.stories.length;s++){ try { var tc = d.stories[s].textContainers; if (tc.length && tc[tc.length-1].overflows) over.push(d.stories[s].contents.substr(0,12)); } catch(e){} }
d.save();
var names = ["1_文章", "2_予定表", "3_お知らせ", "4_カウントダウン", "5_時計", "6_画像"];
for (var i = 0; i < names.length; i++){
  with (app.jpegExportPreferences){ jpegExportRange = ExportRangeOrAllPages.EXPORT_RANGE; pageString = String(i + 1); exportingSpread = false; exportResolution = 72; jpegQuality = JPEGOptionsQuality.MAXIMUM; antiAlias = true; }
  d.exportFile(ExportFormat.JPG, File(ROOT + "/デザイン見本/" + names[i] + ".jpg"), false);
}
"OK 更新したリンク=" + upd + (miss.length ? "\n問題: " + miss.join(" / ") : "") + (over.length ? "\nあふれ: " + over.join(" / ") : "");
