# 三輪くるみ　素体原画 第3稿と追加原画

[7動作の仕様書](motions.md) · [全168枚のファイル一覧とSHA-256](manifest.csv) · [動作別の比較ページ](index.html)

全身PNGは各460×620 px。ImageGenで作画し、基準姿勢と照合して輪郭と関節印を調整しました。比較ページはこのフォルダーを一式保存し、index.html をブラウザで開くと全身の方向を切り替えられます。

| 原画 | 枚数 | 比較と測定 |
|---|---:|---|
| [第3稿の16姿勢×8方向](poses/art/) | 128 | [肩と腰の修正](poses/README.md) |
| [正面の顔向き・開口・呼吸](extra10/art/) | 10 | [修正前後](extra10/review.png) · [関節位置](extra10/markers.csv) |
| [顔向き4種×開口4段階](yaw-mouth/art/) | 16 | [正面・閉口を含む25通り](yaw-mouth/matrix.png) · [口の位置](yaw-mouth/check.csv) |
| [正面以外の7方向×吸気2段階](breath14/art/) | 14 | [輪郭の重ね合わせ](breath14/overlay.png) · [関節位置](breath14/markers.csv) |

![正面の主要姿勢](front.png)

## 8方向シート

上段は正面、右前45°、右側面、右後45°。下段は背面、左後45°、左側面、左前45°。左右は本人基準です。シート、待機画の参照用コピー、生成直後の素材、比較図は168枚に重複計上していません。

- [浅いおじぎ](poses/sheets/bend.png)
- [深いおじぎ](poses/sheets/bow.png)
- [右手で説明](poses/sheets/explain.png)
- [ガッツポーズ](poses/sheets/fist.png)
- [笑顔のあいさつ](poses/sheets/greet.png)
- [待機](poses/sheets/idle-8.png)
- [肩まで挙げる](poses/sheets/lift.png)
- [掌を返して紹介](poses/sheets/palm.png)
- [指差し](poses/sheets/point.png)
- [右腕を上げ始める](poses/sheets/raise.png)
- [指を伸ばし始める](poses/sheets/reach.png)
- [拳を構える](poses/sheets/ready.png)
- [左荷重](poses/sheets/shiftL.png)
- [右荷重](poses/sheets/shiftR.png)
- [手振り・内](poses/sheets/waveA.png)
- [手振り・外](poses/sheets/waveB.png)

[正面の追加原画の読み方](extra10/README.md) · [顔と口の比較方法](yaw-mouth/README.md) · [呼吸の測定方法](breath14/README.md)

© こまいろ日和／校内くらし試作部 · [利用条件](../../LICENSE.md)
