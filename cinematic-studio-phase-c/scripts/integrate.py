#!/usr/bin/env python3
import opentimelineio as otio, os, subprocess, json
base=os.path.expanduser('~/workspace/cinematic-studio-phase-c')
tl=otio.schema.Timeline(name='cinematic-studio-phase-c-test')
track=otio.schema.Track(name='V1',kind=otio.schema.TrackKind.Video)
def clip(name,path,start,dur):
 c=otio.schema.Clip(name=name,media_reference=otio.schema.ExternalReference(target_url=path),source_range=otio.opentime.TimeRange(otio.opentime.RationalTime(start*30,30),otio.opentime.RationalTime(dur*30,30)))
 return c
track.append(clip('motion','outputs/hyperframes-test.mp4',0,8))
track.append(otio.schema.Transition(name='dissolve',transition_type=otio.schema.TransitionTypes.SMPTE_Dissolve,in_offset=otio.opentime.RationalTime(15,30),out_offset=otio.opentime.RationalTime(15,30)))
track.append(clip('blender','outputs/blender-test.mp4',0,2))
tl.tracks.append(track)
otio.adapters.write_to_file(tl,f'{base}/reports/timeline.otio')
back=otio.adapters.read_from_file(f'{base}/reports/timeline.otio')
print('OTIO roundtrip',back.name,len(list(back.tracks[0])))
# ASS subtitles Persian + English
ass=f'''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Vazirmatn,54,&H00FFFFFF,&H000000FF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,3,1,2,60,60,90,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.50,0:00:04.00,Default,,0,0,0,,{{\\an2}}مسیر سرزمین کهن\\NThe Ancient Route
Dialogue: 0,0:00:04.20,0:00:07.80,Default,,0,0,0,,{{\\an2}}از شهر آفتاب تا کوه ستاره\\NSun City to Star Mountain
Dialogue: 0,0:00:08.20,0:00:09.40,Default,,0,0,0,,{{\\an2}}معبد سه‌بعدی آزمایشی\\NExperimental 3D Temple
'''
open(f'{base}/assets-test/subtitles.ass','w').write(ass)
# xfade motion(8s) -> blender(5s), offset 7.5, total 12.5; music loop + whoosh-ish filtered noise at transition
cmd=['ffmpeg','-y','-i',f'{base}/outputs/hyperframes-test.mp4','-i',f'{base}/outputs/blender-test.mp4','-stream_loop','1','-i',f'{base}/assets-test/test-music.wav','-f','lavfi','-i','anoisesrc=d=0.7:c=pink:a=0.25','-filter_complex',
"[0:v]fps=30,format=yuv420p[v0];[1:v]fps=30,format=yuv420p[v1];[v0][v1]xfade=transition=fade:duration=0.5:offset=7.5,ass="+f"{base}/assets-test/subtitles.ass"+",format=yuv420p[v];[2:a]atrim=0:9.5,volume=0.75[m];[3:a]bandpass=f=900,afade=t=in:st=0:d=0.2,afade=t=out:st=0.45:d=0.25,adelay=7300|7300[fx];[m][fx]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]",
'-map','[v]','-map','[a]','-c:v','libx264','-crf','17','-preset','medium','-c:a','aac','-b:a','192k','-movflags','+faststart',f'{base}/outputs/integrated-9x16.mp4']
print(subprocess.run(cmd,capture_output=True,text=True).stderr[-2000:])
