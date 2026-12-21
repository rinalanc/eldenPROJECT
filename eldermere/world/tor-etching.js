// The valley is viewed across the grain of the ridge. The three
// green beds have different dips. In the torn, black face the cuts
// turn up the joints and gather in narrow sunlit groups.
export const valleyInk = /* glsl */ `
  vec3 porphyry(vec3 stone,vec3 wash,vec3 n) {
    vec3 p=vInkWorld;
    vec3 toEye=cameraPosition-p;
    float range=length(toEye);
    float terrace=step(2.5,-vGouge.x)-step(8.5,-vGouge.x);
    float back=step(4.5,-vGouge.x)-step(6.5,-vGouge.x);
    float fore=step(6.5,-vGouge.x)-step(8.5,-vGouge.x);
    float pillar=step(8.5,-vGouge.x);
    float height=smoothstep(5.9,18.3,p.y);
    float edge=1.-smoothstep(.04,.47,abs(dot(n,toEye/max(range,.01))));
    float reach=dot(p.xz,vec2(.872,.49));
    vec2 q=vec2(reach,p.y);
    vec2 field=texture2D(inkPlate,q*vec2(.0084,.0034)).ba-.5;
    vec2 scar=texture2D(inkPlate,q*vec2(.031,.009)+.021*field.x).ba-.5;
    vec2 tooth=texture2D(inkPlate,q*vec2(.068,.046)).ba-.5;
    vec2 hair=texture2D(inkPlate,q*vec2(.157,.089)).ba-.5;
    float pressure=clamp(.54+.52*field.y+.41*scar.y+.32*tooth.y+.216*hair.x,0.,1.);
    float rift=.18*scar.x+.12*field.x+.087*tooth.x+.118*hair.y;
    float sun=dot(n,vec3(.763,.52,.384));
    float direction=.36+.47*sun+.19*n.y;
    float sky=clamp(direction+.356*field.y+.277*scar.y+.18*edge,.0,1.);
    float high=smoothstep(.771,.996,vGouge.y);
    float face=smoothstep(.018,.132,stone.g);

    // Keep the hatch size tied to the plane of the bed. Let smaller
    // chips affect the pressure and phase without blurring a whole face.
    float strata=sin(.576*p.y+.874*reach)+.56*sin(1.31*p.y-.732*reach);
    float dip=mix(.392,-.329,back)+.191*fore;
    float slope=p.y+reach*dip;
    float bed=slope+.228*strata+.14*field.x+.078*scar.y+.031*tooth.x;
    float narrow=fract(bed*.842+.107*scar.x);
    float notch=1.-smoothstep(.013,.197,narrow);
    float plane=clamp(.247+.37*pressure+.232*sky+.194*face-.227*notch,.0,1.);
    float width=clamp(.109+.387*plane+.236*rift+.159*hair.x+.088*scar.y,.042,.753);
    float seam=cutAtScale(bed,width,.401,rift*.746,-3.,slope);
    float branch=p.y-.793*reach+.261*strata-.13*field.y+.112*scar.x;
    float rake=cutAtScale(branch,.081+.263*pressure,.348,rift,-2.,p.y-.793*reach);
    float fleck=smoothstep(.318,.573,tooth.x+.671*hair.x+.311*scar.y);
    float gap=smoothstep(.395,.828,pressure+.21*sky+.169*field.x);
    float printed=seam*(.766+.447*rake)+rake*(.162+.283*fore+.319*gap);
    printed*=.571+.53*plane+.173*fleck;
    vec3 mineral=mix(vec3(.067,.139,.087),vec3(.134,.17,.087),back);
    mineral*=mix(vec3(1.),vec3(.886,.803,.894),fore);
    vec3 sage=mix(vec3(.0041,.0097,.0082),vec3(.015,.027,.016),back);
    sage+=mineral*(.016+.97*printed)*(.547+.594*plane)*(.57+.49*height);
    sage+=vec3(.067,.086,.049)*(.17*fleck+.312*high)*seam;

    // The high buttress catches the light along the western side of
    // each flake. Its lee side holds the full density of the ink.
    float axis=reach-.046*p.y;
    float split=axis+.087*field.x+.042*scar.y+.022*tooth.x+.047*sin(q.y*.97+.44*q.x);
    float fracture=fract(.846*split+.113*sin(1.57*reach)+.047*strata);
    float ledge=1.-smoothstep(.033,.187,fracture);
    float shade=smoothstep(.367,.892,fracture);
    float lift=clamp(.18+.514*sky+.31*pressure+.12*high+.174*ledge-.224*shade,.0,1.);
    float fine=clamp(.017+.316*lift+.207*ledge+.307*rift+.126*hair.x,.014,.667);
    float rib=cutAtScale(split,fine,.421,.707*rift,-3.,axis);
    float chisels=rib*(.719+.383*lift+.396*ledge+.221*fleck);
    float crest=smoothstep(13.,23.6,p.y);
    vec3 slate=vec3(.0014,.0015,.0015)+stone*(.051+.162*sky);
    vec3 facing=mix(vec3(.074,.119,.093),vec3(.208,.251,.169),crest);
    float grain=(.249+.819*lift)*(.368+.762*height)*(.626+.428*pressure);
    slate+=facing*grain*(chisels+.192*ledge*lift+.073*seam*sky);
    slate+=vec3(.061,.082,.065)*(.31+.57*edge)*rib*lift*high;
    slate+=vec3(.074,.056,.036)*(1.-height)*pressure*(.49*rake+.64*fleck);
    float throat=1.-smoothstep(14.7,21.42,p.y+2.7*field.x+1.06*tooth.y);
    slate*=1.-.519*throat*pillar;
    float shadow=step(10.5,-vGouge.x)*(1.-smoothstep(.12,1.28,abs(p.z+152.61+.49*field.y)));
    slate*=1.-.756*shadow;

    // Only the two green shoulders receive the distant wash. At the
    // lower crossing the foreground stays dark through the rising mist.
    float hill=terrace*smoothstep(5.1,13.4,p.y+1.61*field.x+.664*scar.y);
    float turn=smoothstep(38.3,42.9,p.x)*high*(1.-back)*(1.-fore);
    vec3 cliff=mix(slate,sage,hill*(1.-.66*turn));
    float foot=1.-height;
    float drift=texture2D(inkPlate,vec2(reach,p.y)*vec2(.0021,.011)-vec2(.0012*inkClock,0.)).a-.5;
    float hollow=1.-smoothstep(.41,4.131,abs(p.y-11.86+3.13*drift+1.761*field.x));
    float haze=(.111*hill+.089*back+.042*fore+.021*foot+.029*pillar*height);
    haze+=hollow*(.052+.189*hill+.041*fore)*(.631+.67*drift+.31*seam);
    vec3 green=mix(vec3(.024,.053,.041),vec3(.063,.105,.068),back);
    green=mix(green,vec3(.034,.067,.072),inkLoft.y);
    cliff=mix(cliff,green,haze);
    float density=max(.0,range-6.)*inkAir;
    float air=1.-exp(-density*(.137+.129*foot));
    float thick=smoothstep(.008,.024,inkAir);
    vec3 medium=mix(green*.67,inkMist,.264+.736*thick);
    cliff=mix(cliff,cliff*vec3(.28,.64,.77),inkLoft.y);
    cliff=mix(cliff,medium,air);
    cliff=mix(cliff,inkMist,thick*smoothstep(19.,97.,range)*.79);

    vec3 close=wash*(.24+.19*pressure+.96*mix(chisels,printed,hill));
    close+=vec3(.046,.047,.034)*fleck*lift;
    close=mix(close,inkMist,1.-exp(-density*.74));
    float retreat=mix(smoothstep(8.,32.,range),smoothstep(19.,48.,range),terrace);
    return mix(close,cliff,retreat);
  }
`;
