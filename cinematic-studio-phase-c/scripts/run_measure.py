#!/usr/bin/env python3
import subprocess,sys,time,resource,json,os
label=sys.argv[1]; cmd=sys.argv[2:]
start=time.time(); p=subprocess.run(cmd); elapsed=time.time()-start
ru=resource.getrusage(resource.RUSAGE_CHILDREN)
rec={"label":label,"cmd":cmd,"exit":p.returncode,"elapsed_s":round(elapsed,3),"max_rss_kb":ru.ru_maxrss,"user_cpu_s":round(ru.ru_utime,3),"sys_cpu_s":round(ru.ru_stime,3)}
path=os.path.expanduser("~/workspace/cinematic-studio-phase-c/reports/measurements.jsonl")
with open(path,"a") as f:f.write(json.dumps(rec)+"\n")
print(json.dumps(rec)); sys.exit(p.returncode)
