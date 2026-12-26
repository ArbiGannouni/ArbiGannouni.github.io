const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const names=['Le riz','Le saumon','La flamme','La garniture','Le service'], stops=[0,1.66,2.58,4.02,5]
const light=matchMedia('(prefers-reduced-motion:reduce)')
const main=$('main'),stage=$('#stage'),rail=$('#rail')
rail.innerHTML=names.map((n,i)=>`<button data-to="${i}" aria-label="${n}">0${i+1}</button>`).join('')
let step=0
function go(i){scrollTo({top:(main.offsetHeight*(light.matches?.8:5/6))*(light.matches?(i+.5)/5:stops[i]/5),behavior:light.matches?'instant':'smooth'})}
all('[data-to]').forEach(b=>b.onclick=()=>go(+b.dataset.to))
$('#scroll').onclick=()=>go(Math.min(4,step+1))
let qty=1,cart=0
const euro=n=>(12*n).toFixed(2).replace('.',',')+' €',dialog=$('dialog'),article=$('article')
function modal(html){article.innerHTML=html;if(!dialog.open)dialog.showModal()}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('#house').onclick=()=>{modal('<h2>La maison Nagi</h2><p>Notre pièce signature se prépare en cinq gestes. Sous le saumon juste saisi, un riz vinaigré façonné à la main. Quelques gouttes de teriyaki, du sésame et la fraîcheur de la cébette pour finir.</p><button class="cta">Découvrir le nigiri</button>');$('article button').onclick=()=>{dialog.close();go(4)}}
function basket(){
 $('#count').textContent=cart
 modal('<h2>Votre panier</h2>'+(cart?`<p>Nigiri saumon aburi <strong>${euro(cart)}</strong></p><div class="qty"><button aria-label="Retirer une pièce">−</button><output>${cart}</output><button aria-label="Ajouter une pièce">+</button></div><button id="remove">Retirer</button><p>Total <strong>${euro(cart)}</strong></p><p>Commande de démonstration, sans paiement.</p><button class="cta">Simuler la commande</button>`:'<p>Votre panier est vide.</p><button class="cta">Voir le nigiri</button>'))
 if(cart){all('article .qty button').forEach((b,i)=>b.onclick=()=>{cart+=i?1:-1;basket()});$('#remove').onclick=()=>{cart=0;basket()}}
 $('article .cta').onclick=()=>{if(!cart){dialog.close();go(4);return}cart=0;$('#count').textContent=0;modal('<h2>Merci !</h2><p>Simulation terminée. Aucune commande envoyée, aucun débit effectué.</p>')}
}
$('#bag').onclick=basket
$('#buy').onclick=()=>{cart+=qty;basket()}
all('#order .qty button').forEach((b,i)=>b.onclick=()=>{qty=Math.max(1,qty+(i?1:-1));$('output').textContent=qty;$('#price').textContent=euro(qty)})
// Phone sprites share a single 2D surface. Load Three only for the desktop scene.
const compact=matchMedia('(pointer:coarse),(max-width:760px)').matches
let scene,camera,renderer,ctx,W,H,dpr
const screen=$('#scene'),fx=$('#fx').getContext('2d')
async function initScene(){
 if(!compact){
  try{
   await new Promise((done,fail)=>{
    const script=document.createElement('script')
    script.src='three.min.js';script.onload=done;script.onerror=fail
    document.head.append(script)
   })
   scene=new THREE.Scene()
   camera=new THREE.OrthographicCamera(0,1,1,0,.1,200)
   camera.position.z=100
   renderer=new THREE.WebGLRenderer({canvas:screen,antialias:true,alpha:true})
  }catch{ /* Use the same 2D path if WebGL is unavailable. */ }
 }
 if(!renderer)ctx=screen.getContext('2d')
}
const layers={},surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const scale=compact ? .625 : 1,fish=surface(Math.ceil(970*scale),Math.ceil(375*scale)),fc=fish.getContext('2d'),shade=surface(512,140),sc=shade.getContext('2d')
fc.scale(scale,scale)
sc.scale(256,70)
const shadow=sc.createRadialGradient(1,1,0,1,1,1)
shadow.addColorStop(0,'#1f100aaa');shadow.addColorStop(.5,'#1f100a65');shadow.addColorStop(1,'#1f100a00')
sc.fillStyle=shadow;sc.fillRect(0,0,2,2)
function layer(id,img){
 if(ctx){layers[id]=img;return}
 const map=new THREE.CanvasTexture(img);if(id==="fish"){map.generateMipmaps=false;map.minFilter=THREE.LinearFilter};map.colorSpace=THREE.SRGBColorSpace
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:THREE.DoubleSide}))
 mesh.renderOrder=scene.children.length;scene.add(mesh);layers[id]=mesh
}
function place(id,x,y,w,h,a=0,opacity=1){
 const m=layers[id],img=ctx?m:m.material.map.image
 h=h||Math.abs(w)*img.height/img.width
 const radius=.5*(Math.abs(w)+h)
 const visible=opacity>.001&&y+radius>0&&y-radius<H&&x+radius>0&&x-radius<W
 if(ctx){
  if(!visible)return
  ctx.save();ctx.globalAlpha=opacity;ctx.translate(x,y);ctx.rotate(a);ctx.scale(Math.sign(w),1)
  ctx.drawImage(img,-Math.abs(w)/2,-h/2,Math.abs(w),h);ctx.restore()
 }else{
  m.visible=visible
  if(!visible)return
  m.position.set(x,H-y,0);m.scale.set(w,h,1);m.rotation.z=-a;m.material.opacity=opacity
 }
}
function resize(){
 const width=stage.clientWidth,height=stage.clientHeight
 if(width===W&&height===H)return
 W=width;H=height;dpr=Math.min(compact?1.35:2,devicePixelRatio)
 if(renderer){renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);camera.right=W;camera.top=H;camera.updateProjectionMatrix()}
 for(let c of [ctx,fx].filter(Boolean)){
  const ratio=compact&&c===fx?1:dpr
  c.canvas.width=W*ratio;c.canvas.height=H*ratio;c.setTransform(ratio,0,0,ratio,0,0)
 }
 if(compact&&$('#paper').dataset.ready)return
 const paper=$('#paper');paper.dataset.ready=1;paper.width=W;paper.height=H
 const p=paper.getContext('2d'),data=p.createImageData(W,H)
 for(let i=0;i<data.data.length;i+=4){data.data[i]=data.data[i+1]=data.data[i+2]=Math.random()<.5?0:255;data.data[i+3]=Math.random()*14}
 p.putImageData(data,0,0)
 for(let i=0;i<W*H/2300;i++){p.save();p.translate(Math.random()*W,Math.random()*H);p.rotate(Math.random()*Math.PI);p.strokeStyle=i%2?'#76553526':'#fff9e948';p.lineWidth=Math.random()+.3;p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(4,2,Math.random()*16+3,Math.random()*3);p.stroke();p.restore()}
}
const imgs={}
async function start(){
 await Promise.all([initScene(),...'rice wood raw wasabi grill final plate sticks'.split(' ').map(async k=>{let img=imgs[k]=new Image();img.src=k+'.webp';await img.decode()})])
 for(let k of ['floor','plate','sticks','contact','wood','right','rice','under','fish','wasabi'])layer(k,imgs[k]||(k==='right'?imgs.wood:k==='fish'?fish:shade))
 resize()
 gsap.registerPlugin(ScrollTrigger)
 ScrollTrigger.config({ignoreMobileResize:true})
 const tl=gsap.timeline({paused:true,defaults:{ease:'none'}})
 tl.to({t:0},{t:5,duration:5},0)
 // Explicit endpoints keep reverse scrolling and orientation changes deterministic.
 function panel(id,from,to,at,duration){
  tl.fromTo(id,{yPercent:from},{yPercent:to,duration,immediateRender:false},at)
 }
 panel('#blue',0,-100,.66,.7)
 panel('#coal',0,-100,1.8,.53)
 panel('#red',0,-7,2.9,.19)
 panel('#red',-7,-44,3.12,.57)
 panel('#red',-44,-100,3.69,.41)
 panel('#white',0,-100,4.1,.49)
 tl.fromTo('#brush,#intro',{y:0},{y:()=>-H*1.02,duration:.75},.57)
 const titles=all('.title')
 titles.forEach((el,i)=>{
  const begin=[1.32,2.1,3.09,4.53][i],end=[1.85,2.96,4.05][i]
  tl.fromTo(el,{yPercent:50,opacity:0},{yPercent:0,opacity:1,duration:.1},begin)
  if(i<3)tl.to(el,{opacity:0,yPercent:-50,duration:.1},end)
 })
 let last=-1,queued=0,progress=0
 function update(p){
  const t=light.matches?stops[Math.min(4,Math.floor(p*5))]:p*5
  if(t===last)return
  last=t;tl.time(t);draw(t)
 }
 ScrollTrigger.create({trigger:main,start:'top top',end:()=>main.offsetHeight*(light.matches?.8:5/6),
  onUpdate:s=>{
   progress=s.progress
   if(!compact)return update(progress)
   if(!queued)queued=requestAnimationFrame(()=>{queued=0;update(progress)})
  },onRefresh:s=>{cancelAnimationFrame(queued);queued=0;const oldH=H;resize();if(oldH!==H)tl.invalidate();last=-1;update(s.progress)}})
 light.addEventListener('change',()=>ScrollTrigger.refresh())
 // A collapsing browser toolbar changes dvh but not the scene's logical size.
 // Let CSS handle those small resizes. Rebuild on rotation or split-screen changes.
 let pending
 new ResizeObserver(()=>{
  clearTimeout(pending)
  if(stage.clientWidth!==W||Math.abs(stage.clientHeight-H)>H*.24)
   pending=setTimeout(()=>ScrollTrigger.refresh(),120)
 }).observe(stage)
}
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x))
let previousFish
function texture(burn,sauce,herbs){
 const key=burn+sauce+herbs
 if(key===previousFish)return
 previousFish=key
 fc.clearRect(0,0,970,375);fc.drawImage(imgs.raw,0,27)
 if(burn){fc.save();fc.beginPath();fc.rect(0,0,970*burn,375);fc.clip();fc.clearRect(0,0,970,375);fc.drawImage(imgs.grill,0,27);fc.restore()}
 if(sauce){fc.save();fc.beginPath()
 for(let [i,x] of [260,390,605,755].entries()){let h=380*ease(sauce*1.7-i*.19);if(h<16)continue;fc.moveTo(x-65,16);fc.lineTo(x+65,16);fc.lineTo(x+34-h*.27,h);fc.lineTo(x-64-h*.27,h);fc.closePath()}
 fc.clip();fc.drawImage(imgs.final,0,0);fc.restore()}
 if(herbs){fc.globalAlpha=herbs;fc.drawImage(imgs.final,0,0);fc.globalAlpha=1}
 if(renderer)layers.fish.material.map.needsUpdate=true
}
const dots=all('#rail button'),header=$('header'),next=$('#scroll'),order=$('#order'),notes=$('#notes')
const labels=[['',''],['Saumon frais','Wasabi'],['','Saumon snacké'],['Sauce teriyaki','Sésame torréfié'],['Teriyaki','Cébette fraîche']]
let active=-1,fxVisible=false
function draw(t){
 let u=(a,b)=>ease((t-a)/(b-a)),mob=W<=760&&H>540,finish=u(4.04,4.65),lift=u(.55,1.5),turn=u(1.57,2.39)-u(2.45,3.1),drop=u(.97,1.49),burn=u(2.32,2.84),sauce=u(3.15,3.57),herbs=u(3.54,3.89)
 step=t<.97?0:t<2.06?1:t<3.09?2:finish<.57?3:4
 if(active!==step){
  active=step
  dots.forEach((b,i)=>b.classList.toggle('active',step===i))
  ;[...notes.children].forEach((el,i)=>{el.textContent=labels[step][i];el.hidden=!el.textContent})
  notes.classList.toggle('last',step===4)
 }
 // Match each label to the actual rising edge instead of tinting the entire rail at once.
 const edge=t<4.1?1-clamp((t-.66)/.7):1-clamp((t-4.1)/.49)
 const onDark=y=>t<4.1?y>=edge:y<edge
 const center=mob?.31:.32+.18*lift
 const spacing=mob?Math.min(44,Math.max(30,.05*H))+2:Math.min(54,Math.max(32,.054*H))+2
 const top=Number((center*100).toFixed(2))+'%'
 if(rail.style.top!==top)rail.style.top=top
 dots.forEach((b,i)=>{
  const y=center+(i-2)*spacing/H
  b.classList.toggle('inverse',onDark(y))
  b.classList.toggle('crossing',Math.abs(y-edge)*H<12)
 })
 header.classList.toggle('inverse',onDark(compact?.046:.07))
 header.classList.toggle('crossing',edge>0&&edge<.14)
 header.classList.toggle('serving',t>=4.1)
 next.classList.toggle('inverse',onDark(.94))
 next.classList.toggle('crossing',edge>.87&&edge<1)
 if(next.hidden!==(t>4.11))next.hidden=t>4.11
 if(order.hidden!==(t<4.6))order.hidden=t<4.6
 const opacity=(u(1.48,1.56)-u(1.94,2.02))+(u(2.31,2.42)-u(2.96,3.08))+(u(3.55,3.75)-u(4.1,4.21))+u(4.55,4.68)
 if(notes.style.opacity!==String(opacity))notes.style.opacity=opacity
 if(fxVisible)fx.clearRect(0,0,W,H)
 fxVisible=t>2.2&&t<3.92
 ctx?.clearRect(0,0,W,H)
 const unit=Math.min(W*(mob?.84:.416),H*.733),w=unit*(.88+.12*lift-.17*turn-.21*finish),x=W/2,y=H*((mob?.575:.606)-.02*lift-.073*(u(2.92,3.46)-u(4.22,4.6))-(mob?.12:.045)*finish),angle=-.092+.11*lift+.24*turn+.035*finish
 const r=w*.735,ph=unit*(mob?.94:1.43),py=H*(mob?.463:.56)+H*(1-u(4.06,4.56))
 place('floor',x,py+ph*.154,ph*1.07,ph*.28,0,.87)
 place('plate',x,py,ph,ph*.439)
 place('sticks',x+ph*(mob?.497:.523),py+ph*.056,ph*(mob?.39:.45),0,-.55)
 place('contact',x,y+r*(.273-.099*finish),r*1.22,r*.202,angle*.45,.25+.75*finish)
 const bamboo=Math.min(W*.64,H*1.2),gap=W*(mob?.342:.31)-W*(mob?.078:.153)*(u(0,.36)-u(.36,.82))+W*.28*u(.52,1)
 for(let i of [-1,1])place(i<0?'wood':'right',x+i*(gap+bamboo*.47),y-bamboo*.113-H*.11*u(.48,1),-i*bamboo)
 place('rice',x,y,r,r*.38,angle)
 const fy=y-w*.086-H*1.035*(1-drop)
 place('under',x,y-r*.065,r*1.06,r*.237,angle+.065,u(1.34,1.49)*.85)
 texture(burn,sauce,herbs)
 place('fish',x,fy,w,w*.343,angle)
 place('wasabi',x-w*.045,fy-w*.14-H*.61*(1-u(1.31,1.55)),w*.121,0,angle,1-u(2.36,2.53))
 if(t>2.2&&t<2.99)flame(x+(burn-.5)*w,fy+w*(-.09+(.06+angle)*(burn-.5)),w,t,u(2.2,2.39)-u(2.78,2.99))
 if(t>2.48&&t<3.69)steam(x,fy-w*.11,w,t,(u(2.48,2.9)-u(3.14,3.69)))
 if(t>3.08&&t<3.92)garnish(x,fy,w,t)
 renderer?.render(scene,camera)
}
function flame(x,y,w,t,p){
 const c=fx;c.save();c.translate(x,y);c.rotate(W<=760?.74:.55);c.scale(w,w);c.globalCompositeOperation='lighter'
 for(let j=0;j<(compact?8:26);j++){
 c.globalAlpha=p*(j===0?.54:compact?.35:.11);let g=c.createLinearGradient(-.7,0,.1,0)
 g.addColorStop(0,'#147aff00');g.addColorStop(.39,'#115cff');g.addColorStop(.69,'#48cbff');g.addColorStop(.86,'#ff9225');g.addColorStop(1,'#fc410000')
 c.fillStyle=g;c.beginPath();let d=Math.sin(128*t+j*2.6)*.058,k=Math.cos(j+93*t)*.048
 c.moveTo(-.84,d*.6);c.bezierCurveTo(-.58,d-.06,-.08,k-.034,.12+d,k);c.bezierCurveTo(-.15,k+.04,-.36,d+.096,-.84,d*.6);c.fill()
 }c.restore()
}
// Bake the soft plume once instead of blurring moving paths every frame on a phone.
let mist
function mobileSteam(x,y,w,t,p){
 if(!mist){
  mist=surface(88,164)
  const c=mist.getContext('2d')
  c.filter='blur(4px)';c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=6
  c.beginPath();c.moveTo(44,160);c.bezierCurveTo(96,102,0,82,54,14);c.stroke()
 }
 fx.save()
 for(let i=-1;i<=1;i++){
  fx.globalAlpha=p*.52
  fx.drawImage(mist,x+w*(.095*i-.12+.036*Math.sin(9*t+i)),y-w*(.41+.05*Math.sin(6*t+i)),w*.24,w*.45)
 }
 fx.restore()
}
function steam(x,y,w,t,p){
 if(compact)return mobileSteam(x,y,w,t,p)
 fx.save();fx.translate(x,y);fx.filter='blur('+w*.008+'px)'
 for(let j=0;j<(W<760?9:22);j++){fx.strokeStyle='rgba(255,255,255,'+(W<760?.11:.054)*p+')';fx.lineWidth=w*.009;fx.beginPath()
 for(let i=0;i<60;i++){let z=i/60;fx.lineTo(w*(.11*Math.sin(j*67)+.05*Math.sin(z*8-t*11+j*.28)*z),-w*z*(.2+.32*Math.sin(j*2+t)**2))}
 fx.stroke()}fx.restore()
}
function garnish(x,y,w,t){
 fx.save()
 for(let i=0;i<4;i++){
 let z=(t-3.08-i*.07)*4.3,xx=x+w*[-.25,-.12,.12,.28][i],yy=y+w*[-.112,-.136,-.072,-.027][i]
 if(z<0||z>1.31)continue
 let g=fx.createLinearGradient(xx-w*.012,0,xx+w*.012,0);['#431000','#902100','#dc7734','#612100','#401000'].forEach((k,j)=>g.addColorStop(j/4,k));fx.fillStyle=g
 fx.fillRect(xx-w*.012,yy*ease((z-.75)/.56),w*.024,yy*(ease(z/.55)-ease((z-.75)/.56)))
 }
 for(let i=0;i<13;i++){let z=(t-3.44-i*.018)*4.3;if(z<0||z>=1)continue
 let a=Math.sin(i*43)*.22,xx=x+a*w,yy=(y-w*(.113-a*.178))*z*z
 fx.beginPath();fx.ellipse(xx,yy,w*(i%3?.012:.027),w*(i%3?.005:.014),i+z*6,0,7)
 if(i%3){fx.fillStyle='#ffdf9d';fx.fill()}else{fx.strokeStyle='#79951e';fx.lineWidth=w*.009;fx.stroke()}}
 fx.restore()
}
start()
