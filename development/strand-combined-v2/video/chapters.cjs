const fs=require('fs'),{execFileSync}=require('child_process')
const rows=fs.readFileSync('timing.csv','utf8').trim().split('\n').slice(1).map(t=>t.split(','))
const ch=rows.filter((r,j)=>!j||r[2]!=rows[j-1][2]||r[3]!=rows[j-1][3])
const end=+rows.at(-1)[0]+ +rows.at(-1)[1]
const meta=ch.map(([t,,mode,title],i)=>['[CHAPTER]','TIMEBASE=1/1000','START='+Math.round(t*1000),'END='+Math.round((ch[i+1]?.[0]||end)*1000),'title='+title+'　'+['3方向','5方向','5段階','上半身','8方向','8方向'][mode]].join('\n')).join('\n')
fs.writeFileSync('chapters.txt',';FFMETADATA1\ntitle=三輪くるみ 毛束別統合原画 第2稿 全168枚\n'+meta+'\n')
execFileSync('ffmpeg',['-v','error','-y','-i','Kurumi-Strands-v2-168.mp4','-i','chapters.txt','-map','0:v','-map_metadata','1','-map_chapters','1','-c','copy','-movflags','+faststart','Kurumi-168.mp4'])
