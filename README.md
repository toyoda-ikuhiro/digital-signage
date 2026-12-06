# デジタルサイネージ

学校の玄関や廊下のテレビに、お知らせ・予定・行事までの日数などを流すためのソフトです。
**HTMLファイル1つ**で、編集画面と全画面の表示を兼ねています。インストールやインターネット接続は要りません。

## 使ってみる

- ブラウザで開く：https://toyoda-ikuhiro.github.io/digital-signage/
- 自分のパソコンで使う：このリポジトリの `デジタルサイネージ.html` をダウンロードして、Chrome や Edge で開きます。

入力した内容は、そのブラウザの中に自動で保存されます（ほかの人には見えません）。
別のパソコンへ移すときは「💾 書き出し → データ（JSON）」で保存し、移した先で「📂 読み込み」をします。

## できること

- スライド7種類：文章・お知らせ・予定表・画像・時計・カウントダウン・おそうじ
- 色のテーマ6種類、下を流れるテロップ、表示する期間の指定、長い文の自動縮小
- 背景のイラスト12種類（季節で自動に切りかえることも、スライドごとに選ぶこともできます）
- 静かなBGM（6曲、順番に流すこともできます）と、切りかわりのチャイム
- 「📺 大画面に表示」で、テレビ・プロジェクターには表示、手元では編集
- 「表示用HTML」を書き出せば、テレビにつないだ別のパソコンで開くだけで自動再生

くわしい操作は、ソフトの右上「？ 使い方」を見てください。

## フォルダの中身

| 場所 | 中身 |
|---|---|
| `デジタルサイネージ.html` | ソフト本体（これだけで動きます） |
| `index.html` | 公開ページの入口（本体へ移動するだけ） |
| `デザイン/` | 画面デザインの元データ。Illustrator（図版）・InDesign（画面見本・背景画カタログ）・InCopy（文言の校正）とその作り直し用スクリプト |
| `デザイン/デザイン見本/` | 画面見本と背景画カタログの JPG・PDF |
| `デザイン/作り直し方.txt` | 図版やデザインを作り直す手順 |
| `typing-bunsho/index.html` | 文書タイピングソフト（約1200字の長文入力練習）。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/typing-bunsho/ |
| `excel-kansu/index.html` | Excel関数 段階学習ドリル。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/excel-kansu/ |
| `scratch/index.html` | はじめてのプログラミング ― Scratchで学ぶ。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/scratch/ |
| `eibunpo-ko2/index.html` | 高2英文法 難易度別問題集（準動詞・関係詞・仮定法＋入試頻出）。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/eibunpo-ko2/ |
| `souji-avatar/index.html` | 清掃中アバター（1人がしゃべって注意を呼びかける掃除中の看板）。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/souji-avatar/ |
| `souji-avatar-2nin/index.html` | 清掃中アバター 2人版（2人のかけ合いで注意を呼びかける）。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/souji-avatar-2nin/ |
| `qr/index.html` | 学習アプリ QRコード一覧（全アプリのQRをまとめた印刷用ページ。書体は Adobe Fonts kit pvk1gti）。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/qr/ |
| `kyotsu-kokugo/index.html` | 共通テスト国語 一問一答。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/kyotsu-kokugo/ |
| `kyotsu-sugaku/index.html` | 共通テスト数学 一問一答。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/kyotsu-sugaku/ |
| `kyotsu-eigo/index.html` | 共通テスト英語 一問一答。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/kyotsu-eigo/ |
| `kyotsu-rika/index.html` | 共通テスト理科基礎 一問一答。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/kyotsu-rika/ |
| `kyotsu-shakai/index.html` | 共通テスト社会 一問一答。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/kyotsu-shakai/ |
| `excel-shijisho/index.html` | Excel作業指示書トレーナー（提出したxlsxを自動採点）。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/excel-shijisho/ |
| `keiyaku-trainer/index.html` | 契約文書 訂正トレーナー。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/keiyaku-trainer/ |
| `kojo-jisshu/index.html` | トヨタ生産方式 工場実習シミュレーター。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/kojo-jisshu/ |
| `sansu-karuta/index.html` | さんすう カルタ（盲学校むけ・音声読み上げ）。公開ページ：https://toyoda-ikuhiro.github.io/digital-signage/sansu-karuta/ |

デザインの作り直しには Adobe Illustrator・InDesign・InCopy と Node.js（Mac）が必要です。ソフトを使うだけなら要りません。
