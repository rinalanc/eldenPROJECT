// The Whale Road's animation supplies two world positions. Copy the
// coordinates as the artist's vector may be re-used during the next pose.
export const whaleHead={x:174,y:28,z:420}
export const whaleLantern={x:157,y:25,z:425}
export const wyrmLip={x:-164,y:26,z:414,live:false}
export const willowFlight={x:154,y:14.18,z:185.4}
export const bellLip={x:7.24,y:11.47,z:315}

export function whaleSound(head,lantern) {
  whaleHead.x=head.x
  whaleHead.y=head.y
  whaleHead.z=head.z
  whaleLantern.x=lantern.x
  whaleLantern.y=lantern.y
  whaleLantern.z=lantern.z
}

export function wyrmSound(origin,lip) {
  wyrmLip.x=origin.x+lip.x
  wyrmLip.y=origin.y+lip.y
  wyrmLip.z=origin.z+lip.z
  wyrmLip.live=true
}

// The release is a single choir. Follow its centre of light instead of
// allocating voices for individual wings. The censer carries the last tail.
export function willowSound(x,y,z,weight) {
  const k=1/(weight+.106)
  willowFlight.x=(x+154*.106)*k
  willowFlight.y=(y+14.18*.106)*k
  willowFlight.z=(z+185.4*.106)*k
}

export function bellSound(pivot,angle) {
  bellLip.x=pivot[0]+4.82*Math.sin(angle)
  bellLip.y=pivot[1]-4.82*Math.cos(angle)
  bellLip.z=pivot[2]
}
