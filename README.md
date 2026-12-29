# スロウタンケ

`dist` をそのまま配信する、ブラウザ用の障害物レースです。検査は `node tests/run.mjs` で行います。

題名は「ケンタウロス」を逆から読んだ「スロウタンケ」です。英語の「RUATNEC」も、CENTAURの逆です。

## ミニゲーム

出走画面の「ミニゲーム」から始まる、横に進むジャンプのゲームです。`dist/js/mini/run.js` が決まりと当たり判定、`picture.js` が絵、`play.js` が操作と音を受け持ちます。ゴールは2000 m先です。障害は、`run.js` の `figures` にある「穴が続く形」「低い物のあとに高い物」などの組み合わせで並び、進むほど間が詰まります。どのコースもゴールまで跳んで行けることを、`tests/mini-check.mjs` で確かめています。そこで走る自動の走者は `tests/mini-hand.mjs` です。

共有用の画像は `node tools/share.mjs <日本語の書体ファイル>` で作ります。今の画像には [Noto Serif JP](https://fonts.google.com/noto/specimen/Noto+Serif+JP)（SIL Open Font License 1.1）を使いました。

## 音の作り方と出典

- 効果音と馬の声は `tools/sounds.mjs`、曲は `tools/music.py` が計算で作ります。録音は使っていません。
- 語り、王様、人間、観客の声は `tools/voices.py` が作ります。文章は `tools/voices.json` にあります。読み上げには [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)（Apache-2.0）を使いました。モデルはこのリポジトリに含めていません。
- 出走画面と物語の曲は、1～2世紀の墓碑に刻まれた「[セイキロスの墓碑銘](https://en.wikipedia.org/wiki/Seikilos_epitaph)」の旋律です。
- レース中の曲は、ギリシャの踊りに使われる7拍子で新しく作りました。
