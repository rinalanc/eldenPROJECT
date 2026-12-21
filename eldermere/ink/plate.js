// The atlas and the field book share one lightweight first impression.
// miniatures.webp is packed left to right, seven 256 × 144 plates per row.
// Keep the sheet order independent of how the map is sorted or translated.
const plates = [
  'start','wizard','bridge','lookout','valley','hart','lake',
  'hermit','cave','raven','rampart','capital','garden','cathedral',
  'nave','traveller','rowan','mill','armillary','glasswing','library',
  'gate','king','willow','drowned','wyrm','whale','moon'
]

export function platePosition(id) {
  const i=plates.indexOf(id)
  return i<0 ? '' : (i%7)*100/6+'% '+Math.floor(i/7)*100/3+'%'
}

export function showPlate(image,id,src) {
  if(image.getAttribute('src')===src && (!image.complete||image.naturalWidth))return
  const miniature=image.previousElementSibling
  const position=platePosition(id)
  miniature.style.setProperty('--plate', position)
  miniature.hidden=!position
  // A browser can keep painting the old image until the new one decodes.
  // Cover that interval, including failed requests, with the right subject.
  image.style.opacity='0'
  image.src=src
  function reveal() {
    if(image.getAttribute('src')!==src||!image.complete||!image.naturalWidth)return
    image.style.opacity=''
    miniature.hidden=true
  }
  if(image.complete)reveal()
  else if(image.decode)image.decode().then(reveal,reveal)
  else image.onload=reveal
}
