# 三輪くるみ　毛束別原画 第5案基準・全168枚

素体第3稿に合わせた静止原画です。各コマのPNGと毛束ごとにIDを付けた編集用SVGは[対応表](frames.csv)から同名で探せます。髪の色は束を識別するための制作色です。

|区分|枚数|原画と編集用データ|比較・照合|
|---|---:|---|---|
|[待機8方向](idle/README.md)|8|[PNG](idle/art)・[SVG](idle/svg)|[全身](idle/standing.png)・[正面の比較](idle/front/compare.png)・[正面以外の照合](idle/audit.json)|
|[15姿勢 × 8方向](motion/README.md)|120|[PNG](motion/frames)・[SVG](motion/svg)|[姿勢別比較](motion/compare)・[照合](motion/verify.csv)|
|[顔向き・開口24枚と呼吸16枚](extra40/README.md)|40|[PNG](extra40/art)・[SVG](extra40/svg)|[比較](extra40/compare)・[照合](extra40/verify.csv)|

![待機の8方向](idle/turn.png)

## 再合成

Node.js と sharp 0.35.5 を使用します。再出力時はファイルを更新するため作業コピーで実行してください。各区分のREADMEに重ね順を記載しています。

- 待機正面は [idle/front](idle/front/README.md) で `node draw.cjs all` と `node check.cjs` を実行します。出力の front460.png と Front.svg が idle/art/0.png と idle/svg/0.svg に対応します。
- 残る7方向は idle で `node render.cjs all`、`node verify.cjs`、`node audit.cjs` の順です。待機の部位別合成は4倍サイズで照合しています。独立した毛束PNGから重ねると、7方向の描線の縁に最大2/255の色差が出ます。
- motion は `node measure.cjs`、`node draw.cjs`、`node audit.cjs` の順です。extra40 は `node build.cjs` で再出力と照合を行います。
- ImageGen初稿は作画資料です。修正版は素体と待機の毛束形状を基準に再構成しました。見えない部分には推定を含みます。

[利用条件](../../LICENSE.md)
