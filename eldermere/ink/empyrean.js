// Light of the mended moon. Cast the measuring circles of the old
// armillary onto a sphere about the summit. Their common pole follows the
// actual stone, including the parallax when the traveller climbs the stair.
export const empyrean = /* glsl */ `
  uniform vec4 diadem;
  float runeStroke(float x, float w, float pixel) {
    return (1.-smoothstep(w,w+pixel,abs(x)))*min(1.,1.42*w/pixel);
  }
  float nightDust(vec2 p,float seed,float point) {
    vec2 k=floor(p);
    vec2 cell=fract(p)-.5;
    vec3 h=fract(k.xyx*vec3(.1031,.11369,.13787)+seed);
    h+=dot(h,h.yzx+33.33);
    vec3 random=fract((h.xxy+h.yxx)*h.zyx);
    vec2 offset=cell-(random.xy-.5)*.77;
    float size=.009+.031*random.y*random.y;
    float rr=length(offset);
    float centre=runeStroke(rr,size,point);
    // A handful of bright stars take the four tapered cuts of a graver.
    vec2 distanceXY=abs(offset);
    float spoke=min(distanceXY.x,distanceXY.y)+.107*max(distanceXY.x,distanceXY.y);
    float accent=smoothstep(.914,.997,random.z);
    float points=runeStroke(spoke,.0138,point)*(1.-smoothstep(.021,.18,rr));
    float glint=.73*points+.148*exp(-rr*19.);
    return (.566*centre+glint*accent)*smoothstep(.713,.993,random.z);
  }
  vec3 goldVault(vec3 sky,vec3 ray,vec2 u,float cloud,float fine){
    float eclipse=diadem.x,bloom=diadem.y,reach=diadem.z,song=diadem.w;
    vec3 centre=vec3(0.,60.,566.)-cameraPosition;
    float distanceToOrb=length(centre);
    vec3 axis=centre/max(1.,distanceToOrb);
    vec3 east=normalize(vec3(axis.z+.0001,0.,-axis.x));
    vec3 north=cross(axis,east);
    vec2 coords=vec2(dot(ray,east),dot(ray,north));
    float front=smoothstep(.46,.94,dot(axis,ray));
    float radius=clamp(9.18/max(1.,distanceToOrb),.058,.74);
    vec2 polar=coords/radius;
    float r=length(polar);
    float px=clamp(length(fwidth(polar))*.61,.00073,.079);
    float a=atan(polar.y,polar.x+.00001);
    float veil=.76+.21*cloud+.19*fine;
    // A blue hour moves in below the stars. Leave the cochineal line
    // at the horizon visible behind the last of the clouds.
    vec3 dusk=vec3(.0023,.008,.016)+sky*vec3(.084,.236,.462);
    vec3 ribbon=vec3(.002,.014,.022)*(.42+.54*cloud+.17*fine);
    float slope=u.y+.047*cloud+.006*fine;
    vec3 night=mix(sky*vec3(.816,.65,.729),dusk+ribbon,smoothstep(.011,.379,slope));
    // Project through the nadir so there is no seam across the meridian.
    vec2 dust=ray.xz*(26.24/max(.18,1.+ray.y));
    float pix=max(.0012,.77*(length(dFdx(dust))+length(dFdy(dust))));
    float stars=nightDust(dust,8.369,pix)+.21*nightDust(dust*2.39,.169,pix*2.39);
    night+=vec3(.94,.803,.537)*stars*veil*smoothstep(.033,.33,u.y);
    vec3 result=mix(sky,night,eclipse);
    // On a re-opening the edge never cuts across the moving fragments.
    float nimbus=exp(-2.7*max(.0,r-1.))*(.011+.062*reach+.081*bloom);
    float radial=runeStroke(r-1.018,.0043,px)*.348+exp(-abs(r-1.)*21.)*.153;
    float fringe=sin(12.*a-.159)+.39*cos(19.*a+.41)+.29*cos(8.*a);
    float hair=abs(sin(83.*a+.213*fine));
    float shafts=(1.-smoothstep(.72,2.+.165*fringe,r))
                *max(.001,.018+.017*fringe+.057*hair)*(.62+.63*bloom);
    vec3 gold=vec3(1.,.555,.166);
    float open=front*reach*smoothstep(11.,22.,distanceToOrb);
    result+=gold*open*(nimbus+veil*(radial+shafts));
    // Six rays mark the six offerings. Etched subdivisions and one fine
    // broken latitude pick up the gilt stitching on the pilgrim's coat.
    float sun=0.;
    float grant=reach*reach;
    float angle=a-.108+.061*(grant-1.);
    float cycle=fract(angle*.954929658+.5)-.5;
    float f=cycle*1.04719755;
    float x=r*cos(f),y=r*abs(sin(f));
    float pen=.0037;
    float ring=runeStroke(r-1.136,.0034,px)+.546*runeStroke(r-1.179,.0025,px);
    float marks=abs(fract(angle*28.64788976+.5)-.5)*.034906585;
    float fifth=1.-smoothstep(.001,.017,abs(fract(angle*5.72957795+.5)-.5));
    float grad=runeStroke(marks,pen*.71,px)*(1.-smoothstep(1.102,1.106,r))*smoothstep(1.076-.02*fifth,1.088-.018*fifth,r);
    float sign=abs(x-1.552)+y*3.16;
    float spear=runeStroke(sign-.292,pen*1.502,px)+.608*(1.-smoothstep(.153,.176,sign));
    float kite=abs(x-1.552)*3.53+y;
    float jewel=runeStroke(kite-.117,pen*1.943,px)+.74*(1.-smoothstep(.099,.114,kite));
    float beam=runeStroke(y,pen,px)*(1.-smoothstep(1.63,2.66,x));
    float heel=1.-smoothstep(.038,.052,length(vec2(x-1.135,y)));
    float bead=runeStroke(length(vec2(x-1.135,y))-.079,.005,px);
    float third=runeStroke(r-1.57,.0037,px)*(1.-smoothstep(.21,.43,abs(cycle)));
    sun=.479*ring+.37*grad+.123*third+.409*beam+.81*(heel+bead)+.968*(spear+jewel);
    float fade=1.-smoothstep(1.+1.37*grant,1.38+1.37*grant,r);
    result+=open*gold*sun*fade*(.125+.875*song)*(.684+.174*cloud+.233*fine)*(.707+.6*bloom);
    return result;
  }
`
