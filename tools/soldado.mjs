/* Prepara el soldado: quita texturas (van aparte en webp), une cuerpo y visor, y genera una malla ligera para los enemigos.
   Uso: node tools/soldado.mjs Soldier.glb assets/r3/soldado.glb  (requiere @gltf-transform/* y meshoptimizer) */
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,resample,quantize,join,weld,simplifyPrimitive} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';
await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),d=await io.read(process.argv[2]),r=d.getRoot();
for(const a of r.listAnimations())if(a.getName()==='TPose')a.dispose();
for(const t of r.listTextures())t.dispose();
const ms=r.listMeshes(),a=ms.find(m=>/Mesh/.test(m.getName())),v=ms.find(m=>/visor/i.test(m.getName()));
for(const m of ms)for(const p of m.listPrimitives())for(const n of p.listSemantics())if(/TEXCOORD_[1-9]/.test(n))p.setAttribute(n,null);
const mat=a.listPrimitives()[0].getMaterial();mat.setName('sold');
await d.transform(weld());
const node=n=>r.listNodes().find(x=>x.getMesh()===n);
const lo=d.createMesh('lo');for(const p of a.listPrimitives()){const c=p.clone();for(const s of p.listSemantics())c.setAttribute(s,p.getAttribute(s).clone());c.setIndices(p.getIndices().clone());simplifyPrimitive(c,{simplifier:MeshoptSimplifier,ratio:.3,error:.02});lo.addPrimitive(c)}
const hi=node(a),ln=d.createNode('lo').setMesh(lo).setSkin(hi.getSkin());(hi.getParentNode()||r.listScenes()[0]).addChild(ln);hi.setName('hi');
v.listPrimitives().forEach(p=>{p.setMaterial(mat);a.addPrimitive(p);});node(v)?.dispose();
await d.transform(resample(),dedup(),prune({keepLeaves:true,keepAttributes:true}),quantize());
for(const m of r.listMeshes())console.log(m.getName(),m.listPrimitives().map(p=>p.getIndices().getCount()/3));
await io.write(process.argv[3],d);
