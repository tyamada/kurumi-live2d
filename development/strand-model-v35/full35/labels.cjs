const sharp=require('sharp')
let navy='#172D42',teal='#007d72',red='#db414a'
let text=(x,y,s,size=25,color=navy)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}">${s}</text>`
for(let k=0;k<3;k++){
let t='<rect width="1620" height="862" fill="#f1f5f8"/><rect width="1620" height="84" fill="'+navy+'"/>'+text(32,55,'くるみ　／　右前 45°　　'+['待機 → 説明 → 待機','腕を上げる途中','掌を返した姿勢'][k],31,'white')+text(1320,54,'Cubism Core',26,'white')
for(let j=0;j<3;j++)t+=text(24+j*536,136,(k?['原画 ＋ 第34案','原画 ＋ 第35案','最大幅の位置　／　原画 px']:['第34案　修正前','第35案　修正後','最大幅の位置　／　原画 px'])[j],24,[red,teal,navy][j])
t+=text(24,808,k?'赤　修正前の輪郭':'通常速度　／　4.30 秒',23,k?red:navy)+text(560,808,k?'青緑　修正後の輪郭':'左手の遮蔽と裾の形',23,teal)+text(1096,808,k?'破線　原画の最大幅の高さ':'腰帯から裾までを比較',23)
if(k) for(let j=0;j<3;j++)t+=text(1096,188+j*200,['原画','第34案','第35案'][j],20,[navy,red,teal][j])
sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1620" height="862" font-family="Hiragino Sans" font-weight="600">${t}</svg>`)).png().toFile('title'+k+'.png')
}
