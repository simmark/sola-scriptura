"""Run the HTTP/browser regression suite and write machine-readable evidence."""
import argparse,json,os,subprocess,sys,time
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--private',type=Path)
parser.add_argument('--output',type=Path,default=root/'_qa')
args=parser.parse_args();out=args.output.resolve();out.mkdir(parents=True,exist_ok=True)
jobs=[(p.stem,[str(p)]) for p in sorted((root/'tests').glob('test_*.py'))]
if args.private:jobs.append(('private_library',[str(root/'tests/test_library.py'),'--private',str(args.private.resolve())]))
def run(job):
    name,cmd=job;t=time.perf_counter()
    result=subprocess.run([sys.executable,*cmd],cwd=root,env={**os.environ,'QA_OUTPUT':str(out)},capture_output=True,text=True)
    evidence=result.stdout.strip()
    if result.returncode:evidence=result.stderr[-1800:]
    row={'case':name,'status':'PASS' if result.returncode==0 else 'FAIL','seconds':round(time.perf_counter()-t,2),'evidence':evidence}
    print(name,row['status'],flush=True);return row
with ThreadPoolExecutor(max_workers=2) as executor:results=list(executor.map(run,jobs))
(out/'regression.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
sys.exit(any(r['status']!='PASS' for r in results))
