// 画面デザインの文章を InCopy 原稿（InCopy原稿/*.icml）として書き出し、.indd にリンクする
#target indesign
var ROOT = File($.fileName).parent.fsName;
var NAME = "サイネージ画面デザイン.indd";
app.scriptPreferences.userInteractionLevel = UserInteractionLevels.NEVER_INTERACT;
var d; try { d = app.documents.itemByName(NAME); d.name; } catch(e){ d = app.open(File(ROOT + "/" + NAME)); }
var dir = Folder(ROOT + "/InCopy原稿"); if (!dir.exists) dir.create();
var old = dir.getFiles("*.icml"); for (var i=0;i<old.length;i++) old[i].remove();
var n = 0, skip = 0, seen = {}, log = [];
for (var s = 0; s < d.stories.length; s++){
  var st = d.stories[s];
  if (st.textContainers.length == 0){ skip++; continue; }
  var pg = st.textContainers[0].parentPage; if (!pg){ skip++; continue; }
  var plain = st.contents.replace(/[\s\r\n]/g, "");
  if (plain.length < 4 || /^[0-9:年月日（）月火水木金土]+$/.test(plain)){ skip++; continue; }   // 時刻や日付だけの枠は対象外
  if (seen[plain]){ skip++; continue; } seen[plain] = true;   // 全画面に共通の見出し・テロップは1本だけ
  var head = st.contents.replace(/[\r\n\t]/g, " ").replace(/[\/\\:*?"<>|]/g, "").substr(0, 12);
  var f = File(dir.fsName + "/p" + pg.name + "_" + ("00" + (s + 1)).slice(-3) + "_" + head + ".icml");
  try { st.exportFile(ExportFormat.INCOPY_MARKUP, f); n++; } catch(e){ log.push("書き出し失敗 " + head + ": " + e.message); }
}
d.save();
"OK 書き出し=" + n + " 対象外=" + skip + (log.length ? "\n" + log.join("\n") : "");
