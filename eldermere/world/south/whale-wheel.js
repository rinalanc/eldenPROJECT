import {bead,cord,fair,ring,tau} from './whale-cut.js'

const {sin,cos,PI}=Math
const pine=0x245655,oak=0x83543a,bark=0x4a302b,rope=0x907555,iron=0x413734,bronze=0xb67a47,brass=0xe0aa64

export function helm({hull:b,trim:m,etch:d}){
  // The spokes of the old helm echo the star on the answering horn.
  // The keel is buried up to the foot of the wheel, with the original
  // ratlines still fastened to their cleats on either side.
  const x=-3.14,y=1.941,z=.244
  const boss=[x,y,z]
  b.rod([x-.84,-.26,z],[x-.53,y+.017,z],.319,bark,7,.217)
  for(const s of [-1,1]){
    b.tube([[x-.824,-.19,z+s*1.424,.223],[x-.583,.817,z+s*.622,.181],
      [x-.534,y-.037,z+s*.194,.12]],oak,6)
    b.rod([x-.632,-.19,z+s*.527],[x-.391,.19,z+s*.544],.187,bark,6)
  }
  b.rod([x-.916,y,z],[x+.16,y,z],.244,pine,10,.291)
  m.rod([x+.139,y,z],[x+.252,y,z],.336,bronze,14,.276)
  bead(m,[x+.219,y,z],.133,.241,.241,brass,10,6)
  ring(b,boss,1.097,1.097,PI*.5,.106,oak,6,40)
  for(const r of [.426,1.041,1.178])ring(m,[x+.059,y,z],r,r,PI*.5,.044,bronze,5,32)
  for(let j=0;j<10;j++){
    const a=tau*j/10+.122,s=sin(a),c=cos(a)
    const pt=(l,w=0)=>[x,y+l*s,z+l*c,w]
    b.tube([pt(.176,.091),pt(.41,.118),pt(.594,.076),pt(.766,.102),
      pt(.91,.047),pt(1.134,.071),pt(1.294,.052),
      pt(j===3?1.337:1.456,.096),pt(j===3?1.414:1.597,.039)],oak,6)
    m.rod(pt(1.222),pt(1.278),.077,brass,6)
    const p=pt(1.098)
    bead(d,[p[0]+.096,p[1],p[2]],.037,.048,.048,brass,5,3)
  }
  for(let s of [-1,1]){
    const post=[x-.04,2.351,2.792*s]
    b.rod([x-.083,-.136,s*2.644],post,.189,bark,6,.126)
    ring(d,post,.173,.185,.176,.027,bronze,4,9)
    const peg=[x-1.532,4.13,s*4.632]
    const path=fair([[x-1.312,5.367,s*3.723],[x-1.983,3.83,s*3.707],
      [x-.683,3.597,s*3.04],post,[x+.215,.772,s*2.163]],17)
    d.tube(path.map(p=>[...p,.038]),rope,5)
    for(let k=0;k<4;k++){
      const w=k*.378
      cord(d,[[peg[0],peg[1]-.73*w,peg[2]],[x-.71,3.331-.72*w,s*(3.714-.044*w)],
        [x-.014,post[1]-.811*w,post[2]]],.03,rope,4,.101,6)
    }
    for(let k=0;k<4;k++){
      const u=s*(2.781+k*.427)
      b.rod([-6.591,.024,u],[-6.91,4.56,u],.159,k%2?pine:oak,5,.136)
    }
    b.rod([-6.783,.184,s*2.299],[-6.71,3.342,s*4.381],.131,oak,5,.173)
    const z=s*1.922
    const collar=[[-7.01,.567],[-6.692,.539],[-6.473,.501],[-6.436,.387],[-6.656,.334,.439]]
    b.surface(pine,16,collar.length-1,(u,v,i,j)=>{
      const [x,r,shade=1]=collar[j]
      return [x,2.504+r*cos(tau*u),z+r*sin(tau*u),shade]
    })
    ring(m,[-6.491,2.504,z],.461,.461,PI*.5,.071,pine,6,16)
    ring(m,[-6.421,2.504,z],.419,.419,PI*.5,.042,brass,5,16)
  }
}
