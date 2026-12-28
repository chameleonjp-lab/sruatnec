# スロウケンタ

`dist` をそのまま配信する、ブラウザ用の障害物レースです。検査は `node tests/run.mjs` で行います。

## 音の作り方と出典

- 効果音と馬の声は `tools/sounds.mjs`、曲は `tools/music.py` が計算で作ります。録音は使っていません。
- 語り、王様、人間、観客の声は `tools/voices.py` が作ります。文章は `tools/voices.json` にあります。読み上げには [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)（Apache-2.0）を使いました。モデルはこのリポジトリに含めていません。
- 出走画面と物語の曲は、1～2世紀の墓碑に刻まれた「[セイキロスの墓碑銘](https://en.wikipedia.org/wiki/Seikilos_epitaph)」の旋律です。
- レース中の曲は、ギリシャの踊りに使われる7拍子で新しく作りました。
