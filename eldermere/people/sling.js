import { circle, shapes, range } from './etch.js'
import { Cut, grain, thong } from './traveler-cut.js'

// A saddle-maker's seam around the cinch. The upper end starts beneath
// the hood and folds round to the strap sculpted into the breast coat.
// The lower end is clipped to the satchel and follows its recoil.
export function makeSling(hero) {
  const back=hero.pack.parent,b=new Cut(),bag=hero.pack
  const {sin,cos}=Math
  const shoulder=[
    [-.119,.409,.009,.73],[-.123,.437,.085,.85],[-.118,.467,.118,.91],
    [-.12,.481,.127,.94],[-.12,.474,.138,.97],[-.115,.468,.15,.96],
    [-.112,.451,.159,.99],[-.101,.43,.165,.988],[-.087,.408,.171,.947],
    [-.062,.384,.174,.99],[-.033,.37,.174,1],[.001,.35,.175,1.03],
    [.041,.327,.183,.971],[.078,.306,.196,1],[.113,.29,.251,1.066],
    [.12,.267,.287,.964],[.116,.234,.286,.72]
  ]
  const at=thong(b,shoulder,.018,.0043,0x774028,39,0x542c1a,0xca9251)
  // A bronze slide with a hinged tongue and a second keeper behind it.
  const fitting=(v,c,w,t)=>{
    b.as(grain.brass)
    const bezel=circle(26,a=>at(Math.sign(cos(a))*1.24*Math.pow(Math.abs(cos(a)),.45),
      v+w*Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),.45),1.65))
    b.loop(c,bezel,t,6,27)
    b.line(0x744125,[at(-1.2,v-w,1.9),at(-.068,v-w*.967,2.59),at(1.24,v-w,1.9)],.0027,5,8)
    b.line(0xffcd76,[at(0,v-w,2.08),at(0,v,2.81),at(.035,v+w*1.051,2.17),at(.041,v+w*1.14,1.77)],.0026,5,9)
  }
  fitting(.694,0xd3a057,.033,.0038)
  for(const v of [.556,.598,.637]){
    const p=at(0,v,1.29)
    b.as(grain.hide).oval(0x291717,...p,.0035,.00296,.0018,8,5)
  }
  // An integral hammered stud with a domed, deep green glass cabochon.
  const stud=(v,r)=>{
    const [x,y,z]=at(0,v,1)
    b.as(grain.brass).oval(0xb07839,x,y,z+.001,r,r,.006,14,6)
    b.loop(0xe4bf77,circle(15,a=>[x+r*.84*sin(a),y+r*.84*cos(a),z+.005]),.0017,5,15)
    b.as(grain.stone).oval(0x41765b,x,y,z+.005,r*.62,r*.62,.0067,12,6)
  }
  stud(.475,.0098)
  stud(.943,.0121)
  // A compressed leather pad sits between the satchel and the coat.
  // The original pannier pivot was designed for the bulkier woollen cloak.
  // Keep the crook at its checked clearance. Take up the extra space with
  // quilted linen along the wide, load-bearing section of the bag.
  const pad=b.p.length/3
  b.as(grain.hide)
  b.loft(0x4c3323,[
    [.077,.063,.028,.136,-.029,.65],[.113,.131,.047,.144,-.014,.67],
    [.168,.147,.056,.146,-.009,.78],[.22,.147,.054,.145,-.011,.82],
    [.254,.144,.048,.158,-.016,.879],[.271,.132,.05,.167,-.016,.77],
    [.298,.117,.047,.168,-.011,.76],[.31,.089,.03,.177,.001,.65],
    [.312,.018,.009,.194,.011,.38]
  ],32,14,(p,a,v)=>{
    const line=20*a+.22*sin(8*v)
    p[0]+=.0018*sin(line)*sin(a)
    p[2]+=.0024*sin(line)*cos(a)
    p[3]*=.923+.16*sin(line)
    return p
  })
  b.dyeHide()
  const belt=b.mount(back,bag.material,'Pilgrim sling and keeper')
  const move=(x,y,z,i)=>i<pad?range(y,.396,.26)*range(z,.145,.239):range(z,.099,.205)
  const sway=shapes(belt,(...p)=>[move(...p),0,0],(...p)=>[0,move(...p),0],(...p)=>[0,0,move(...p)])
  return ()=>{
    sway[0]=bag.position.x-.059*bag.rotation.z+.093*bag.rotation.y
    sway[1]=bag.position.y-.216+.111*bag.rotation.z-.111*bag.rotation.x
    sway[2]=bag.position.z-.194-.115*bag.rotation.y+.052*bag.rotation.x
  }
}
