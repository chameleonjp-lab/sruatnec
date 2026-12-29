# スロウタンケ

`dist` をそのまま配信する、ブラウザ用の障害物レースです。検査は `node tests/run.mjs` で行います。

題名は「ケンタウロス」を逆から読んだ「スロウタンケ」です。英語の「RUATNEC」も、CENTAURの逆です。

## 言葉

画面の文字は15の言語で出ます（語りの声は英語です）。文は `dist/js/words/` に、言語ごとに1ファイルずつあります。選ぶ順は、URLの `?lang=`、前に選んだ言語、端末の言語、英語です。題名は、その言語で「ケンタウロス」を指す言葉を逆に並べたものです。文を足す時は15ファイルすべてに足します。鍵のそろいと題名は `tests/words-check.mjs` が確かめます。

## 読み込みの順番

開くと、まず物語（2回目からは出走画面）を出し、レースの準備はその裏で進めます。

1. **最低限の準備**：走者のモデル、コース、描く準備。終わるまで、開始ボタンは「レース準備中 ○%」と出て押せません。割合は `dist/js/main.js` の `shares` で決めています。
2. **表彰式と負けた場面の準備**：物語と出走画面の間に、短い作業に分けて進めます（`race.js` の `rehearse` と `tend`）。残った分はレース中の静かな時に続けます。ミニゲームの間は休みます。

`tests/menu-check.mjs` が、割合が戻らないことと、物語の音や画面を邪魔しないことを確かめます。

## 自動走行

出走画面の「自動走行」は、一度最後まで走った人にだけ出ます。`dist/js/race/diagnostic.js` の `shows` にある8通りのレースを順に走り、どれも優勝します。`tests/show-check.mjs` で確かめています。計測の結果は画面に出さず、結果の画面の `#racePanel` の `data-report` に残します。

## ミニゲーム

出走画面の「ミニゲーム」から始まる、横に進むジャンプのゲームです。`dist/js/mini/run.js` が決まりと当たり判定、`picture.js` が絵、`play.js` が操作と音を受け持ちます。ゴールは2000 m先です。障害は、`run.js` の `figures` にある「穴が続く形」「低い物のあとに高い物」などの組み合わせで並び、進むほど間が詰まります。どのコースもゴールまで跳んで行けることを、`tests/mini-check.mjs` で確かめています。そこで走る自動の走者は `tests/mini-hand.mjs` です。

共有用の画像は `node tools/share.mjs <日本語の書体ファイル>` で作ります。今の画像には [Noto Serif JP](https://fonts.google.com/noto/specimen/Noto+Serif+JP)（SIL Open Font License 1.1）を使いました。

## 音の作り方と出典

- 効果音と馬の声は `tools/sounds.mjs`、曲は `tools/music.py` が計算で作ります。録音は使っていません。
- 語り、王様、人間、観客の声は `tools/voices.py` が作ります。文章は `tools/voices.json` にあります。読み上げには [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)（Apache-2.0）を使いました。モデルはこのリポジトリに含めていません。
- 出走画面と物語の曲は、1～2世紀の墓碑に刻まれた「[セイキロスの墓碑銘](https://en.wikipedia.org/wiki/Seikilos_epitaph)」の旋律です。
- レース中の曲は、ギリシャの踊りに使われる7拍子で新しく作りました。
