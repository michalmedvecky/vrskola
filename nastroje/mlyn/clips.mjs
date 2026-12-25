import {execFileSync as run} from 'node:child_process'
const options={stdio:'inherit'}
for(const [mode,title] of [['staff','Mlynar-a-pomocnici'],['grain','Od-zrna-k-mouce'],['power','Mlyn-v-chodu']]){
  run(process.execPath,['src/preview.cjs',mode],options)
  run(process.execPath,['src/preview.cjs',mode,'mix'],options)
  run('ffmpeg',[
    '-v','error','-y','-framerate','24','-i','build/film/%04d.jpg','-i','build/film/track.webm',
    '-t','28','-vf','fade=t=in:st=0:d=0.25,fade=t=out:st=27.6:d=0.4',
    '-af','volume=4dB,alimiter=limit=0.76:attack=4:release=70:level=0:latency=1,afade=t=in:st=0:d=0.2,afade=t=out:st=27.45:d=0.55',
    '-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p',
    '-c:a','aac','-b:a','192k','-movflags','+faststart','dist/'+title+'.mp4'
  ],options)
}
