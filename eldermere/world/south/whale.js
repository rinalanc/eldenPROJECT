import * as THREE from 'three'
import {whaleSound} from '../../ink/south-anchors.js'
import {C,clamp,ease,tau,Carving,carving} from './whale-cut.js'
import {horn} from './whale-horn.js'
import {meadow} from './whale-meadow.js'
import {keels} from './whale-keels.js'
import {borough} from './whale-borough.js'
import {lights} from './whale-lanterns.js'
import {pilots} from './whale-pilots.js'
import {visage} from './whale-visage.js'
import {leviathan} from './whale-body.js'

const {sin,cos}=Math
const duration=13.6

export function makePlace(state){
  const {studio,south,camera}=state
  const court=new THREE.Group(),whale=new THREE.Group()
  court.name='The Whale Road'
  court.position.set(C.x,C.y,C.z)
  studio.group.add(court)
  court.add(whale)
  whale.name='The keeper of the drowned fleet'
  whale.rotation.order='YZX'
  keels(state)
  const call=horn(state,court)
  const shade=meadow(state)
  const swim=leviathan(studio,whale)
  const glow=new Carving()
  const gold=studio.material('whale-hot',{kind:'gold',side:THREE.DoubleSide,hatch:.74,
    emissive:0xff9f37,emissiveIntensity:1.062})
  const lids=visage(studio,whale,glow)
  borough(studio,whale,glow)
  const blink=lids(carving(studio,whale,glow,gold,'Every window facing the water',164))
  const escort=pilots(studio,whale)
  const head=new THREE.Vector3(),lantern=new THREE.Vector3()
  const swing=lights(studio,whale,gold,lantern)
  let age=duration,again=false,offset=-tau
  function reset(){age=duration;again=false;offset=-tau;call(duration)}
  function activate(){if(age>=duration){age=0;offset+=tau}else again=true}
  function pose(dt,time){
    age+=dt
    if(age>=duration&&again){age-=duration;again=false;offset+=tau}
    const d2=(camera.position.x-C.x)**2+(camera.position.z-C.z)**2
    if(d2>515*515)return
    // Integrate a smooth acceleration and deceleration, with a long
    // steady glide over the road. Repeated calls join at the same pose.
    const f=clamp(age/duration),k=.19
    const ramp=x=>x*x*x*(1-.5*x)
    const lap=(f<k?k*ramp(f/k):f>1-k?1-k-k*ramp((1-f)/k):f-k*.5)/(1-k)
    const turn=ease(0,k,f)*ease(1,1-k,f)
    const pass=lap*tau,h=.31+pass+.078*sin(time*.269)
    const low=.5-.5*cos(pass)
    const cycle=.78*time+.47+pass+offset
    whale.position.set(
      3.02+13.6*(sin(h)-sin(.31))+.43*sin(.47*time),
      20.02-6.67*low+1.73*turn*(1-.92*low*low)+.74*sin(cycle-.74)+.45*cos(.43*time),
      9+13.86*(cos(h)-cos(.31))+.68*sin(.377*time))
    whale.rotation.set(-.041*sin(cycle-.41)-.086*turn,h,
      .046+.035*cos(cycle-.83)-.119*sin(pass)*turn)
    swim(cycle,.92-.32*turn,turn)
    if(d2>201*201)return
    call(age)
    blink(age,time)
    shade(whale,low)
    swing(time,pass+offset,turn)
    escort(time,pass+offset,turn)
    head.set(13.4,.2,-.3).applyQuaternion(whale.quaternion).add(whale.position).add(court.position)
    lantern.applyQuaternion(whale.quaternion).add(whale.position).add(court.position)
    whaleSound(head,lantern)
  }
  pose(0,0)
  studio.flows.push(pose)
  return {activate,reset,head}
}
