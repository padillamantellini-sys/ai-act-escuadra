import asyncio,base64,subprocess
from playwright.sync_api import sync_playwright as P
J=[('pino','Pine Medium',7,"o.branch.children[0]=46;o.branch.sections[0]=6;o.branch.sections[1]=3;o.branch.segments[0]=6;o.branch.segments[1]=3;o.leaves.count=9;o.leaves.size*=1.5"),
('roble','Oak Medium',5,"o.branch.sections={0:6,1:4,2:3,3:2};o.branch.segments={0:7,1:4,2:3,3:3};o.leaves.count=Math.round(o.leaves.count*.3);o.leaves.size*=1.95"),
('alamo','Aspen Medium',3,"o.branch.sections={0:6,1:4,2:3,3:2};o.branch.segments={0:6,1:4,2:3,3:3};o.leaves.count=Math.round(o.leaves.count*.6);o.leaves.size*=1.45"),
('seco','Oak Medium',11,"o.branch.sections={0:8,1:6,2:4,3:2};o.branch.segments={0:7,1:5,2:3,3:3};o.branch.gnarliness[1]=.25;o.branch.gnarliness[2]=.3;o.leaves.count=0"),
('mata','Bush 1',2,"o.branch.sections={0:3,1:3,2:2,3:2};o.branch.segments={0:4,1:3,2:3,3:3};o.leaves.count=Math.round(o.leaves.count*.6);o.leaves.size*=1.4")]
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--no-sandbox']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e))
    g.goto('about:blank');g.add_script_tag(path='/tmp/w/bake.js');print(g.evaluate('Object.keys(PR)'))
    for n,q,s,m in J:
        r=g.evaluate('([p,s,m])=>bake(p,s,m)',[q,s,m]);open(f'/tmp/w/{n}.glb','wb').write(base64.b64decode(r[0]));print(n,r[1:],len(r[0])//1370,'KB')
