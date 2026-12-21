import {TAU, clamp, mix, hash, noise, smooth} from './land.js';

// Pigments are sampled from a fixed seed and baked once per material.
// All nine washes use the same raster and their own repeating grain.
export const plates = {
  ashlar: {
    name: 'Old ashlar · rubbed edges', size: 512,
    pixel(u, v, i, j) {
      const n = noise(u*17,v*21,224), w = noise(u*98,v*140,611);
      const yy = v*13 + (n-0.5)*0.095 + w*0.029;
      const row = Math.floor(yy), fy = yy-row;
      const xx = u*7 + (row%2)*0.517 + hash(row,11)*0.31 + (w-0.5)*0.027;
      const col = Math.floor(xx), fx = xx-col;
      const joint = Math.min(Math.min(fx,1-fx)*1.75, Math.min(fy,1-fy));
      const chip = w**3 * 0.051 + n**3 * 0.021;
      const mortar = smooth(0.004,0.056,joint-chip);
      const edge = smooth(0.12,0.036,joint-chip);
      const tone = 158 + hash(col,row,241)*58 + (n-0.5)*50 + w*46;
      const p = mix(53+29*w,tone+edge*(fy > 0.5 ? 47 : -37),mortar);
      return [p+6,p+5,p+3];
    }
  },
  ripples: {
    name: 'Current · ripples', size: 256,
    pixel(u, v, i, j) {
      const drift = noise(u*5,v*3,52), fine = noise(u*22,v*116+drift*3,7783);
      const broad = noise(u*4,v*29+drift,823), line = smooth(0.65,0.96,fine);
      const lum = 97 + broad*86 + fine*64 + 36*line;
      return [lum+15*line,lum+14,lum+3];
    }
  },
  cascade: {
    name: 'Cascade · plumes', size: 256,
    pixel(u, v, i, j) {
      const wide = noise(u*24,v*7), fleck = noise(u*63,v*6,814);
      const l = 97 + fleck*83 + wide*111;
      return [l-6,l+17,l+7,212];
    }
  },
  ground: {
    name: 'Damp earth and flakes of mica', size: 256,
    pixel(u, v, i, j) {
      const n = noise(u*10, v*9, 332);
      const fold = noise(u*28 + n*2.5, v*69, 1456);
      const grain = hash(i, j);
      const lum = 126 + n*55 + fold*79 + grain*44 + (grain > 0.958 ? 74 : 0) - (fold < 0.22 ? 64 : 0);
      return [lum + n*19, lum + 7, lum + fold*13];
    }
  },
  caps: {
    name: 'Vermilion, russet and the cracked veil', size: 512,
    pixel(u, v, i, j) {
      const broad = noise(u*21, v*3, 207);
      const twist = u + 0.0055*Math.sin(v*8 + u*TAU*7) + 0.007*broad;
      const flake = noise(twist*73, v*23, 98);
      const spiral = Math.sin(twist*TAU*83 + flake*1.2);
      const groove = Math.pow(clamp(0.53 * spiral + 0.47), 4);
      const crack = smooth(0.78, 0.92, flake) * smooth(0.51, 0.02, v);
      const rim = smooth(0.7, 0, v);
      const lum = 172 + broad*55 + flake*29 - groove*rim*54 + hash(i,j)*21 - crack*137;
      return [lum+16, lum+5-rim*15, lum+8-rim*6];
    }
  },
  bark: {
    name: 'Riven bark and lichen', size: 256,
    pixel(u, v, i, j) {
      const q = u + 0.012*Math.sin(v*TAU+u*31.4) + 0.011*Math.sin(u*43.982-v*TAU);
      const broad = noise(q*33, v*6);
      const fine = noise(q*103 + 0.13*Math.sin(v*25), v*12, 5225);
      const crack = smooth(0.32,0.11,broad) * 0.95 + smooth(0.36,0.13,fine)*0.51;
      const green = smooth(0.56,0.87,noise(u*27,v*17,5125));
      const l = 161 + 60*broad + 52*fine + 22*hash(i,j) - 129*crack;
      return [l - 63*green, l + 33*green, l - 19*green];
    }
  },
  schist: {
    name: 'Quartz veins and shale', size: 384,
    pixel(u, v, i, j) {
      const broad=noise(u*6,v*7,333),n=noise(u*21,v*24,778);
      const mica=noise(u*127,v*149,77),grain=hash(i,j,131);
      const layer=v*24+4.4*broad+0.53*n+0.041*mica;
      const edge=Math.abs(layer-Math.round(layer));
      const cross=u*8.1+1.63*n+0.21*mica+0.11*Math.sin(v*39);
      const chip=Math.abs(cross-Math.round(cross));
      const crack=smooth(0.12,0.026,edge)*smooth(0.27,0.41,n)+
        smooth(0.069,0.021,chip)*smooth(0.56,0.81,broad);
      const band=0.72*hash(Math.floor(layer),2,905)+0.28*broad;
      const l=171+47*band+31*mica+24*grain+16*broad-108*crack;
      const cool=smooth(0.47,0.83,broad);
      return [l+19*(1-cool),l+9,l+21*cool];
    }
  },
  marble: {
    name: 'Rose marble and porphyry', size: 384,
    pixel(u, v, i, j) {
      const grain = noise(u*17,v*23,31);
      const y = v*13+0.18*(grain-0.5), row = Math.floor(y);
      const x = u*8+0.51*(row%2)+0.13*(grain-0.5), col = Math.floor(x);
      const dx = Math.abs(x-col-0.5), dy=Math.abs(y-row-0.5);
      const edge = Math.max(dx,dy)+0.09*(dx*dy*4)**2;
      const s = hash(col,row,812);
      const lum = mix(177+52*s+15*grain,62+45*grain,smooth(0.425,0.498,edge));
      return [lum+19*grain,lum+3,lum+10*s];
    }
  },
  mica: {
    name: 'Tourmaline inclusions', size: 96,
    pixel(u, v, i, j) {
      const cut=noise(u*55,v*2.41,938),n=noise(u*14,v*17,732);
      const l=36+v*176+90*cut+29*n+19*hash(i,j);
      return [l+4,l+18,l+21];
    }
  }
};

export function raster(size, pixel) {
  const a = new Uint8Array(size * size * 4);
  for (let j = 0, n = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const p = pixel(i / size, j / size, i, j);
      a[n++] = clamp(p[0], 0, 255); a[n++] = clamp(p[1], 0, 255);
      a[n++] = clamp(p[2], 0, 255); a[n++] = p[3] ?? 255;
    }
  }
  return a;
}
