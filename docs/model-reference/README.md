# スロウタンケ｜Claude向け 3Dモデル確認ガイド

**4人の手と神殿の優勝シーンを確認する版は [PR #9](https://github.com/chameleonjp-lab/sruatnec/pull/9) の [`fb6d748`](https://github.com/chameleonjp-lab/sruatnec/tree/fb6d748302df02770b433b30814126f0188a59a8) です。** この資料のブランチ `docs/model-reference` は、そのゲーム一式に確認資料だけを追加しました。ここからモデルと動きの両方を読めます。

2026年12月29日の比較時点で、[公開版 #12](https://github.com/chameleonjp-lab/sruatnec/commit/b7544494c00efca1157d8d117f8b781a85a4f23d) と `claude/serene-mendel-mu0tu7` には王様と魔法使いがなく、人間とケンタウロスは旧版です。#9 は未マージで、#12 のにんじんとミニゲームの修正を含みません。この資料のブランチは比較専用です。開発を続ける場合は最新の `main` と #9 の差分を確認し、公開版の変更を維持してください。

## 1. モデル本体と動き

| 役 | ファイル | 頂点数 | 三角形数 | 全関節数 | 収録している動き |
| --- | --- | ---: | ---: | ---: | --- |
| 王様 | [King.glb](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/assets/models/King.glb) | 93,632 | 172,400 | 53 | `idle` `bow` `salute` `decree` |
| 魔法使い | [Wizard.glb](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/assets/models/Wizard.glb) | 85,832 | 161,260 | 56 | `idle` `bow` `chant` `cast` |
| ケンタウロス | [Centaur.glb](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/assets/models/Centaur.glb) | 93,314 | 173,264 | 55 | `idle` `walk` `approach` `greet` |
| 人間 | [Human.glb](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/assets/models/Human.glb) | 62,551 | 116,656 | 53 | `idle` `cheer` |

4体とも、左右の手に各15か所の指関節があります。両手を合わせて30か所、4体で120か所すべてが実際に形状へ影響します。片手につき2,946頂点が指の動きに連動します。走者 [Ruatnec.glb](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/assets/models/Ruatnec.glb) と変身後の馬 [Horse.glb](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/assets/models/Horse.glb) は #12 と同じファイルです。

[models.json](./models.json) には6体のファイル識別値、バイト数、動きの長さ、4体の指ごとの集計があります。`verticesWithFingerInfluence` は左右別の頂点数です。`nonzeroWeightsByFingerJoint` は各関節が影響する頂点を数えます。複数の関節が動かす頂点があるため、各関節の数を足しても手全体の頂点数とは一致しません。`clipSeconds` はファイル内の動きの長さです。ゲーム内での再生速度は場面ごとに変わります。

## 2. 実際の優勝シーンで見る箇所

次の6枚は [WebKitでの画面検査](https://github.com/chameleonjp-lab/sruatnec/actions/runs/52294994863/job/161727537279) で撮った [`6106400`](https://github.com/chameleonjp-lab/sruatnec/commit/6106400fe9e8917611df9a002be87e738f4709a9) の画像です。6体すべてのモデルファイルは `fb6d748` と一致します。撮影後に題名や演出コードが更新されているため、現行の文言やタイミングは下のコードで確認してください。

| 2.60秒　王様の右手 | 6.82秒　迎えに来たケンタウロス | 8.80秒　魔法使いの両手 |
| --- | --- | --- |
| ![王様が右手を開く](./frames/402-2.6.jpg) | ![ケンタウロスが走者と向き合う](./frames/402-6.82.jpg) | ![魔法使いが左手で杖を握る](./frames/402-8.8.jpg) |

| 10.25秒　額に手を添える場面 | 16.50秒　変身後の人間と馬 |
| --- | --- |
| ![額の前の手と魔法の光](./frames/402-10.25.jpg) | ![人間と馬に戻った後の縦画面](./frames/402-16.5.jpg) |

![16.50秒の横画面](./frames/874-16.5.jpg)

- **手の形と動き**　[actor.js](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/js/actors/actor.js) が読み込みと再生を担当します。`HandL` と `HandR`、各指の `Thumb / Index / Middle / Ring / Little` に続く番号 `1〜3` と左右の `L / R`、ルートの移動、各関節の回転、色分け用の `_REGION` を確認してください。4体とも32関節を超えるため、走者と異なる描画経路を使います。
- **魔法使いの左手**　[staff.js](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/js/actors/staff.js) の `giveStaff` が杖を左手に付け、`grip` が手首と指を制御します。左手の15関節は杖を握るために調整されます。モデル単体で開いたときとゲーム内の握り方には違いがあります。杖の形状には [atelier.js](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/js/actors/atelier.js) を使います。
- **表彰式**　[celebrate.js](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/js/actors/celebrate.js) の `makeCourt` が6体と杖を配置します。1.65秒から王様、4.55秒から出迎え、7.62秒から魔法使いに注目してください。11.47秒で人間と馬に切り替わり、16.5秒で終了します。歩幅は [steps.js](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/js/actors/steps.js)、神殿は [palace.js](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/js/actors/palace.js)、進行は [race.js](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/js/race/race.js) の `prepareVictory` から追えます。
- **比較時の注意**　王様の指の開き、親指と杖の接触、ケンタウロスの手と走者の額の距離、人間の手首が喜ぶ動きから待機姿勢へ戻る瞬間を拡大して確認してください。2位以下は [lament.js](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/js/actors/lament.js) と [celebrate.js](https://github.com/chameleonjp-lab/sruatnec/blob/fb6d748302df02770b433b30814126f0188a59a8/dist/js/actors/celebrate.js) の `restore` も参照します。

## 3. 作業中のファイルを変えずに確認する

リポジトリのルートで実行します。`origin` が `chameleonjp-lab/sruatnec` を指していることを確認してください。別のディレクトリに固定版を開き、[SHA256SUMS](./SHA256SUMS) でモデル6件と関連ファイル10件の内容を照合します。

```sh
(
  set -eu
  git fetch origin refs/heads/docs/model-reference
  ref=$(git rev-parse FETCH_HEAD)
  test "$(git rev-parse "$ref^")" = "fb6d748302df02770b433b30814126f0188a59a8"
  work=$(mktemp -d)
  git worktree add --detach "$work/inspect" "$ref"
  cd "$work/inspect"
  echo "$PWD"
  if command -v sha256sum >/dev/null; then
    sha256sum -c docs/model-reference/SHA256SUMS
  else
    shasum -a 256 -c docs/model-reference/SHA256SUMS
  fi
)
```

次は表示された `inspect` ディレクトリで行います。Node.js と npm が必要です。

```sh
npm install --no-audit --no-fund --ignore-scripts --no-package-lock
node tests/ending-flow.mjs
node tests/lament-check.mjs
npm test
```

画面を確認するには、同じディレクトリで `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` を実行し、ブラウザで `http://127.0.0.1:8000/` を開きます。出走画面の「800 m 自動走行」で優勝シーンを確認し、1位の結果画面では「再会を再生」で再視聴します。追加の描画検査は `npm run test:pixels` です。

[PR #9 の検査結果](https://github.com/chameleonjp-lab/sruatnec/actions/runs/52306290658) では完走と再視聴を確認しています。iPhone 17 Pro シミュレーター上の Safari は平均22.5 fps で、実機の60 fpsは未確認です。
