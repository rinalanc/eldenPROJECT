import * as THREE from 'three'
import {courts,sites} from './chart.js'
import {underprint} from './underprint.js'
import {finishUplands} from './upland-stair.js'
import {makeMoor} from './moor.js'
// Regions share the same continuous ground and navigation.
import * as threshold from './threshold.js'
import * as king from './king.js'
import * as willow from './willow.js'
import * as drowned from './drowned.js'
import * as wyrm from './wyrm.js'
import * as whale from './whale.js'
import * as moon from './moon.js'
import * as procession from './procession.js'
import * as arcade from './arcade.js'
import * as ossuary from './ossuary.js'
import * as markers from './markers.js'
import * as russet from './russet.js'
import * as wildwood from './wildwood.js'
import * as rocks from './rocks.js'
import * as heath from './heath.js'
import * as murmuration from './murmuration.js'
import * as relic from './relic.js'
import * as caravan from './wick-caravan.js'
import * as lilies from './bell-orchard.js'
const modules={threshold,king,willow,drowned,wyrm,whale,moon,procession,arcade,ossuary,markers,russet,wildwood,rocks,heath,murmuration,relic,caravan,lilies}

export async function makeSouth(state,paint) {
 const {land,studio}=state, south=land.south
 const models={},done=new Set(),player=new THREE.Vector3()
 let called='',time=90
 Object.assign(south,{player,done,courts,sites,models})
 Object.assign(state,{south})
 makeMoor(state)
 await paint()
 finishUplands(state)
 await paint()
 for(const [name,mod] of Object.entries(modules)){
    if(mod?.makePlace)models[name]=mod.makePlace(state)||{}
    await paint()
 }
 underprint(state)
 for(const c of courts)land.sites[c.id]={x:c.x,z:c.z-10,y:c.y}
 const tick=(p,dt)=>{player.copy(p);time+=dt}
 const reset=()=>{
   for(const mod of Object.values(models))mod.reset?.()
   called='';time=90
 }
 const nearby=p=>{
    if(p.z<110)return
    for(const c of courts) {
      if(Math.hypot(c.x-p.x,c.z-10-p.z)<11.4)return c
    }
 }
 const current=p=>time>=({whale:13.62,willow:12.1,moon:9.1}[called]||8)&&nearby(p)
 const activate=(c,play)=>{
   if(!c||time<8)return
   called=c.id;time=0
   done.add(c.id)
   models[c.id]?.activate?.()
   play('south-'+c.id,new THREE.Vector3(c.x,c.y+1.64,c.z-5),1,1)
   return true
 }
 return Object.assign(south,{tick,reset,nearby,current,activate,activity:()=>({called,time})})
}
