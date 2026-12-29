import { SEED_NODES } from '../../data/seed/nodes';

// El dueño sigue el mismo orden que los identificadores de selección de la escena.
const loom = (SEED_NODES.findIndex(node => node.id === 'b02-industria-textil') + 1) || -1;
// Los shaders de la máquina viajan en el HTML de la consola (como los del planeta), no en el JavaScript.
export const MACHINE_VERTEX = `#version 300 es
 precision highp float;
 layout(location=0)in vec3 aPos;layout(location=1)in vec3 aNormal;layout(location=2)in vec2 aUV;
 layout(location=3)in vec3 aCenter;layout(location=4)in vec3 aX;layout(location=5)in vec3 aY;layout(location=6)in vec3 aZ;layout(location=7)in vec3 aColor;layout(location=8)in vec3 aMeta;
 uniform vec3 uRight,uUp,uForward,uTarget,uLR,uLU,uLF,uLT;uniform vec2 uScale,uLS;uniform float uIso,uTime,uFollow,uGrow,uPass;uniform int uMount;uniform vec4 uZones[8];uniform mat3 uRot[10];uniform vec3 uPiv[10];uniform sampler2D uState,uShift,uMove,uSkin;
 out vec3 vNormal,vColor,vS,vG;out vec2 vUV,vFace;out float vH,vD,vB,vL;flat out vec3 vMeta,vLay;flat out float vZone,vMember;
 // Un volumen que fluye pertenece al tramo de la zona que lo contiene más adentro (8: el núcleo). Al aislar, cada
 // volumen pertenece a la zona que le fijó el build (9: entre bahías, nunca aislada)
 float zoneOf(vec3 p){float z=8.,n=1.;for(int i=0;i<8;i++){vec4 s=uZones[i];float q=s.w>0.?length(p-s.xyz)/s.w:2.;if(q<n){n=q;z=float(i);}}return z;}
 // Lo que se mueve lo pone la tarjeta gráfica. uFollow 1: sigue su ruta (fila 2r: lugar y zona; 2r+1: normal), con
 // fase, paso y desvanecido; 2: gira o brota en su mecanismo (cuatro texeles: lugar y escala, y su marco)
 vec4 mv(int x,int y){return texelFetch(uMove,ivec2(x,y),0);}
 void main(){vec3 C=aCenter,X=aX,Y=aY,Z=aZ;float g=aMeta.z;if(uFollow>.5){vec3 o=aX,s=aY,e1=vec3(1,0,0),e2=vec3(0,1,0),e3=vec3(0,0,1);float a=aZ.x,q=aZ.y,t=uTime;if(uFollow<1.5){float u=fract(aCenter.y+t*aCenter.z),x=u*1023.,f=fract(x),d=clamp(min(u,1.-u)*30.,0.,1.);int i=min(int(x),1022),r=int(aCenter.x+.5)*2;vec4 A=mv(i,r),B=mv(i+1,r);e3=normalize(B.xyz-A.xyz)*(aCenter.z<0.?-1.:1.);e2=mix(mv(i,r+1).xyz,mv(i+1,r+1).xyz,f);e1=cross(e2,e3);if(length(e1)<.01)e1=cross(abs(e3.z)<.8?vec3(0,0,1):vec3(0,1,0),e3);e1=normalize(e1);e2=cross(e3,e1);s*=aZ.z>1.5?step(.02,d):aZ.z>.5?d:1.;if(a==2.){float l=.5+.5*sin(t*9.+q*1.7);o.y+=.06+l*.12;s*=.7+l*.5;}if(a==3.)o.y+=abs(sin(t*6.+q))*.04;if(a==4.)s*=1.+.18*pow(max(0.,sin(t*2.-u*48.)),4.);C=mix(A.xyz,B.xyz,f)+e1*o.x+e2*o.y+e3*o.z;g=A.w;if(a==1.){float k=t*(1.+fract(q*.7))+q;vec3 w=e1*cos(k)+e2*sin(k);e2=e2*cos(k)-e1*sin(k);e1=w;}}else{int k=int(aCenter.x+.5),r=uMount+k/256,c=(k-k/256*256)*4;vec4 P=mv(c,r);mat3 M=mat3(mv(c+1,r).xyz,mv(c+2,r).xyz,mv(c+3,r).xyz);float h=t+aCenter.y;if(a<10.5){float w=h*aCenter.z+q;o=vec3(o.x*cos(w),o.y,o.x*sin(w));e3=vec3(cos(w),0,sin(w));e1=vec3(sin(w),0,-cos(w));}else{float u=fract(h*aCenter.z+q/9.),b=q*2.4+h*.2;if(a<11.5){o=vec3(cos(b)*u*.5,sin(b)*u*.5,u*3.);s=vec3(.35,.28,.23)*(1.+2.*u);}else if(a<12.5){o=vec3(sin(b)*.3,cos(b)*.23,u*1.5);s=vec3(.24,.2,.5)*(1.-u)+vec3(.04,.04,.08);}else if(a<13.5)o=vec3(sin(b)*.3,cos(b)*.35,-u*1.8);else if(a<14.5)o=vec3((u-.5)*3.,sin(b)*.65,cos(b)*.5);else o=vec3(0.,sin(u*3.1416)*.2,u);}C=P.xyz+M*o*P.w;e1=M*e1;e2=M*e2;e3=M*e3;s*=P.w;}X=e1*s.x;Y=e2*s.y;Z=e3*s.z;}
 float id=aMeta.y;bool fl=id>223.5&&id<251.5,pc=id>.5&&id<199.5;float mz=g<-.5?zoneOf(C):g;vZone=fl?zoneOf(C):mz;
 // Con el núcleo aislado, lo que una pieza suya tiene en una bahía (el helipuerto de El Poblado) no se muestra.
 // Tampoco con una bahía aislada, si la pieza llega acoplada (el cuarto número de su traslado dice dónde vive, más
 // 2) El traslado de la pieza y el de su capa giran con ella; el de la zona no
 float mem=1.,iz=-1.,ir=1.;vL=0.;if(uIso>0.){float zq=g<-.5?9.:min(g,9.);int zi=200+int(zq);vec3 sh=texelFetch(uShift,ivec2(int(id+.5),0),0).xyz+texelFetch(uShift,ivec2(zi+10,0),0).xyz*(pc?2.:abs(id-253.)<.5?-1.3:0.),zs=texelFetch(uShift,ivec2(zi,0),0).xyz;if(pc){mem=texelFetch(uState,ivec2(int(id+.5),0),0).a;if(g>-.5&&g<7.5)mem*=max(texelFetch(uState,ivec2(int(g+.5),2),0).a,1.-texelFetch(uState,ivec2(8,2),0).a);float hz=texelFetch(uShift,ivec2(int(id+.5),0),0).w;if(hz>.5&&g>-.5&&g<7.5&&abs(g+2.-hz)>.5)mem=0.;}else if(fl){if(mz>8.5){iz=texelFetch(uShift,ivec2(252,0),0).x-1.;mz=min(iz,8.);zq=clamp(iz,0.,9.);}mem=mz<-.5?0.:texelFetch(uState,ivec2(int((id<239.5?id-224.:id-240.)*9.+mz+.5),3),0).a;}else if(mz>8.5)mem=texelFetch(uShift,ivec2(252,0),0).y;else if(id<254.5){mem=texelFetch(uState,ivec2(int(mz+.5),2),0).a;}// (B9) lo que se mueve y sale lejos de la bahía aislada (un salto de datos hacia otra zona) se recorta a 1,4 radios
 if(uFollow>.5&&iz<0.){iz=texelFetch(uShift,ivec2(252,0),0).x-1.;ir=1.1;}int k=int(zq+.5);mat3 R=uRot[k];C=uPiv[k]+R*(C+sh-uPiv[k])+zs;X=R*X;Y=R*Y;Z=R*Z;}
 vMember=mem;mat3 m=mat3(X,Y,Z);
 // uGrow agranda el volumen hacia afuera, en unidades del mundo (el contorno de la pieza elegida y el resplandor);
 // vG dice cuánto de ese margen hay en cada eje
 vec3 e=vec3(length(X),length(Y),length(Z));float me=min(e.x,min(e.y,e.z));vec3 gp=aPos+sign(aPos)*(me>1e-4?uGrow*min(1.,me*50.)/e:vec3(0.));vG=(abs(gp)-.5)*e/max(uGrow,1e-4);vec3 w=C+m*gp*mix(1.,mem,uIso),p=w-uTarget;if(iz>-.5&&iz<8.){vec4 s=uZones[int(iz)];vL=length(w-s.xyz)-s.w*ir;}vH=w.z;vD=dot(p,uForward);gl_Position=vec4(dot(p,uRight)*uScale.x,dot(p,uUp)*uScale.y,-dot(p,uForward)/90.,1.);vNormal=normalize(mat3(X/max(dot(X,X),1e-8),Y/max(dot(Y,Y),1e-8),Z/max(dot(Z,Z),1e-8))*aNormal);vColor=aColor;vFace=aUV;vB=aPos.z;
 // Cada volumen empieza su dibujo en otra casilla del atlas (el dibujo se repite cada cuatro); la sombra se busca
 // en el lugar del fragmento visto desde la luz, corrido un poco a lo largo de la normal; la capa del atlas sale
 // de la tabla de pieles (material y zona; las piezas y lo que fluye, en sus filas)
 vUV=aUV*vec2(max(e.x,e.y)*3.5,max(e.z,e.y)*3.5)+floor(fract(sin(dot(aCenter.xy,vec2(12.9,78.2)))*43758.)*4.);vec3 l=w+vNormal*.07-uLT;vS=vec3(dot(l,uLR)*uLS.x,dot(l,uLU)*uLS.y,-dot(l,uLF)/90.)*.5+.5;vS.z-=.0004;vMeta=aMeta;vLay=texelFetch(uSkin,ivec2(int(aMeta.x+.5),int(min(vZone,9.)+.5)+(pc||fl?10:0)),0).rgb*255.;
 // Sólo la urdimbre y los rodillos del telar. El cilindro de porcelana tiene largo/diámetro de 0,62/0,14.
 if(id==${loom}.&&aMeta.x==4.){float ratio=e.z/e.x;if(ratio>4.3&&ratio<4.6){vLay.x=28.;vLay.z=160.;}else{vLay.x=11.;vColor=mix(aColor,vec3(.79,.4,.19),.64);}}
 // el resplandor solo envuelve lo que da luz (señal, luz, pantalla, metal fundido)
 float tt=aMeta.x;if(uPass>1.5&&uPass<2.5&&tt!=9.&&tt!=10.&&tt!=15.&&tt!=19.)gl_Position=vec4(2.,2.,2.,1.);}`;
export const MACHINE_FRAGMENT = `#version 300 es
 precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;in vec3 vNormal,vColor,vS,vG;in vec2 vUV,vFace;in float vH,vD,vB,vL;flat in vec3 vMeta,vLay;flat in float vZone,vMember;uniform float uTime,uPicking,uSelected,uHovered,uFocus,uIso,uLite,uPass,uFx,uKind,uSolar;uniform vec3 uForward,uTint,uLF;uniform sampler2D uState;uniform sampler2DArray uAtlas;uniform sampler2DShadow uSM;out vec4 outColor;
 float rand(vec2 p){return fract(sin(dot(p,vec2(17.17,61.37)))*15471.35);}
 void main(){if(vL>0.)discard;
 // Con un mundo elegido, lo que queda delante de su bahía sin ser suyo se dibuja ralo (uno de cada cuatro puntos)
 // y no se elige: la bahía se ve aunque esté adentro de la máquina
 if(uFocus>.5&&vD>1.&&uPicking<1.5&&texelFetch(uState,ivec2(9,2),0).b>.5&&step(vZone,8.5)*texelFetch(uState,ivec2(int(vZone+.5),2),0).b+texelFetch(uState,ivec2(int(vMeta.y+.5),0),0).b<.5&&(uPicking>.5||mod(floor(gl_FragCoord.x),2.)+mod(floor(gl_FragCoord.y),2.)>.5))discard;if(uPicking>.5){float id=vMeta.y;if(abs(id-253.)<.1&&uPicking<1.5||(uIso>.5&&vMember<.5))discard;outColor=vec4(mod(id,256.)/255.,floor(id/256.)/255.,0.,1.);return;}
 // Las otras pasadas del mismo dibujo. 3, el mapa de sombras: solo guarda profundidad. 2, el resplandor: una
 // envolvente que se suma, más tenue hacia su borde (en una caja, por el margen que queda en sus otros dos ejes;
 // en lo redondo, por lo de frente que mira). 1, el contorno de la pieza elegida: una tinta lisa
 if(uPass>2.5)return;vec3 n=normalize(vNormal);
 vec3 st=texelFetch(uState,ivec2(int(vMeta.y+.5),0),0).rgb;
 // Lo que fluye se decodifica por tramos (fila 1: circulación × 9 + zona)
 bool flow=vMeta.y>223.5&&vMeta.y<251.5;
 if(flow){float f=vMeta.y<239.5?vMeta.y-224.:vMeta.y-240.;vec2 fr=texelFetch(uState,ivec2(int(f*9.+vZone+.5),1),0).rg;st.r=fr.r;st.g=max(st.g,fr.g);}
 if(uPass>1.5){vec3 g=max(vG,0.);float f=uKind<.5?clamp(1.-(g.x+g.y+g.z-max(g.x,max(g.y,g.z))),0.,1.):max(0.,dot(n,uForward));outColor=vec4(vColor*f*f*(vZone<.5&&flow?.23:.42)*st.r*(uFocus>.5?max(st.b,texelFetch(uState,ivec2(int(vZone+.5),2),0).b):1.),0.);return;}
 if(uPass>.5){outColor=vec4(uTint,1.);return;}
 float t=vMeta.x;
 // El dibujo de cada material sale de un atlas filtrado, con sus niveles de reducción: de lejos no centellea y de
 // cerca tiene dibujo. La capa la da la tabla de pieles (vLay: capa, paso por segundo, cuánto pone su propio
 // color); alfa, cuánta luz propia
 vec4 T=texture(uAtlas,vec3(vUV*.25+vec2(0.,uTime*(vLay.y-128.)/64.),vLay.x));vec3 col=mix(vColor*T.rgb*2.,T.rgb,vLay.z/255.);float lit=t==4.?0.:T.a;
 // Lo que no se repite en casillas: la ventana encendida toma su luz del color del volumen; la luz titila; el
 // vidrio de torre se aclara hacia arriba; en la Villa, el muro claro lleva su zócalo
 if(t==3.)col=mix(col,(min(vColor.b,vColor.g)>vColor.r)?vec3(.18,.92,1.):vec3(1.,.72,.23),lit*2.);
 if(t==10.)col=mix(col,vec3(1.,.9,.48),.3+.25*sin(uTime*4.+vH*3.+vMeta.y));
 if(t==14.)col*=1.+.4*vB;
 if(t==1.&&vZone==1.&&vColor.r>.7&&vB<-.22)col=vec3(.5,.25,.16)*T.rgb*2.;
 // 20, el sello de la pieza: un dibujo de 5 x 5 en espejo que sale de su número, con su canto de oro
 float edge=min(min(vFace.x,1.-vFace.x),min(vFace.y,1.-vFace.y));
 if(t==20.){vec2 c=floor(vFace*5.);col=mix(vec3(.08,.1,.1),vColor*1.15,step(.5,rand(vec2(min(c.x,4.-c.x),c.y)+vMeta.y*.731)));if(edge<.07)col=vec3(.85,.72,.42);lit=.3;}
 bool pc=vMeta.y>.5&&vMeta.y<199.5;
 // El chasis, más oscuro; las piezas, con sombra de contacto en su base y un borde que las separa del fondo
 if(abs(vMeta.y-253.)<.5&&vZone<7.5)col*=.6;col*=mix((pc?.74:.86)+(pc?.26:.14)*smoothstep(-.5,pc?-.15:-.38,vB),1.,lit);
 col*=mix(pc?.55:.76,1.,smoothstep(0.,pc?.04:.025,edge));col+=(smoothstep(.03,.06,edge)-smoothstep(.06,.12,edge))*.09*max(0.,dot(n,vec3(-.36,-.54,.76)));

 // La sombra proyectada: cuatro lecturas del mapa de sombras de la escena fija, cada una ya suavizada por la
 // tarjeta; fuera del mapa no hay sombra
 float sh=1.;if(uFx>.5&&all(lessThan(abs(vS-.5),vec3(.5)))){sh=0.;for(int i=0;i<4;i++)sh+=texture(uSM,vS+vec3(float(i&1)-.5,float(i>>1)-.5,0.)*.0011)*.25;sh=.45+.55*sh;}
 float shade=.54+.42*max(0.,dot(n,uLF))*sh+.12*max(0.,dot(n,vec3(.365,.183,-.913)));col*=mix(shade,1.,lit);
 // Brillo en el metal, el vidrio y el agua, y luz de borde en todo
 vec3 lamp=mix(vec3(.63,.86,1.16),vec3(1.16,.98,.74),uSolar);
 if(uLite<.5){float layer=vLay.x;bool gloss=layer==34.||layer==5.||layer==6.||layer==13.||layer==14.||layer==18.||layer>=26.&&layer<=28.;
 float spec=pow(max(0.,dot(n,normalize(uLF+uForward))),gloss?40.:9.);
 col+=mix(lamp,vec3(1.),float(flow))*(spec*sh*(gloss?.62:.065)+.09*pow(1.-abs(dot(n,uForward)),3.))*(1.-lit);}
 
 if(t==11.){vec3 dk=vec3(.05,.1,.09);float on=step(.55,rand(floor(vFace*vec2(9.,3.))));vec3 ci=mix(dk,vec3(.45,.62,.55),on*.8),op=mix(dk,vColor*1.15,step(.34,fract(vFace.x*3.))*step(.22,vFace.y)*step(vFace.y,.78));col=mix(ci,op,step(.5,st.r));col=mix(col,vec3(.85,.72,.42),1.-smoothstep(.02,.07,edge));lit=.3;}float mono=dot(col,vec3(.3,.55,.15));
 vec3 calm=mix(vec3(mono),col,.28)*.82;
 col=mix(calm,col,smoothstep(0.,1.,st.r));
 // El foco alcanza a la zona entera (fila 2, azul); con un mundo elegido (casilla 9), lo demás baja de tono sin
 // llegar al gris plano
 if(uFocus>.5){float f=smoothstep(0.,1.,max(st.b,texelFetch(uState,ivec2(int(vZone+.5),2),0).b));float tn=texelFetch(uState,ivec2(9,2),0).b*.3;col=mix(mix(vec3(mono*.62+.05)*vec3(.9,1.,.96),col*.8,tn),col,f);lit*=mix(tn,1.,f);}
 // La señal y las circulaciones conservan su tinta. La temperatura viste la materia también en el nivel ligero.
 if(!flow)col*=mix(lamp,vec3(1.),lit);
 col+=vec3(.55,1.,.86)*st.g*.55;
 // Oclusión por altura (lo hondo, más oscuro) y profundidad de aire hacia el fondo, sin tocar lo que emite luz
 col*=mix(.84+.16*smoothstep(-7.,9.,vH),1.,lit);col=mix(col,mix(vec3(.02,.04,.07),vec3(.07,.05,.04),uSolar),(1.-smoothstep(-24.,6.,vD))*.38*(1.-lit));
 bool selected=abs(vMeta.y-uSelected)<.1&&uSelected>0.,hovered=abs(vMeta.y-uHovered)<.1&&uHovered>0.;

 // La pieza elegida se tiñe apenas; su contorno lo dibuja otra pasada, por fuera de su silueta, y ya no el borde
 // de cada caja
 if(selected||hovered)col=mix(col,selected?vec3(1.,.85,.42):vec3(.6,1.,.9),.2);
 outColor=vec4(col,1.);}`;
// El atlas de materiales. Se hornea una vez, al cargar, en la tarjeta gráfica: una capa de 256 × 256 por material
// (cuatro casillas por lado, y el dibujo empalma en sus bordes), con sus niveles de reducción. En las capas que
// multiplican el color del volumen, 0,5 es neutro; las que ponen su propio color lo dicen en la tabla de pieles
// (renderer.js). Alfa es la luz propia. De la 21 en adelante, las pieles de zona (D3).
export const MACHINE_ATLAS = `#version 300 es
 precision highp float;uniform float uL;out vec4 o;
 float rand(vec2 p){return fract(sin(dot(p,vec2(17.17,61.37)))*15471.35);}
 void main(){vec2 u=gl_FragCoord.xy/64.,q=fract(u),tile=floor(u);float r=rand(tile),m=1.,a=0.,x;vec3 c=vec3(.5);int L=int(uL+.5);
 #define H(k) rand(mod(floor(u*(k)),4.*(k)))
 #define LINE(w) (q.x<w||q.y<w)
 // el ladrillo: dos hiladas por casilla, trabadas
 float row=floor(u.y*2.);vec2 bk=vec2(u.x+mod(row,2.)*.5,u.y*2.),bq=fract(bk);float brick=(.85+.28*rand(mod(floor(bk),vec2(4.,8.))))*(bq.x<.055||bq.y<.1?.6:1.);
 float rust=step(.86,H(2.5)),rivet=step(min(length(q-vec2(.12,.14)),length(q-vec2(.88,.86))),.065);
 // Laminado del núcleo: trama cruzada sobre el mismo dibujo de juntas de panel.
 if(L==0){m=(.94+.1*r)*(.88+.18*H(8.)+.1*H(16.));if(LINE(.035))m*=.72;}
 // Cal: el grano poroso cae sobre una junta mate de borde suave.
 else if(L==1){m=(.88+.2*r)*(1.+.24*(H(5.)-H(11.)))*(.77+.23*smoothstep(.02,.085,min(q.x,q.y)));}
 else if(L==2||L==29||L==30){m=brick*(1.+.4*(H(5.)-H(7.)));if(L==29)m*=1.-.5*smoothstep(.2,1.,q.y)*rand(vec2(tile.x,3.));if(L==30){c=vec3(.68,.46,.36);m*=.78+.36*smoothstep(.07,.22,bq.y)+.12*step(.94,bq.y);}}
 else if(L==3||L==33){m=.65;if(q.x>.17&&q.x<.82&&q.y>.18&&q.y<.8){x=step(L==3?.45:.8,r);m=mix(.65,1.,x);a=x*(L==33?.29:.5);if(L==33)m*=.78+.22*smoothstep(.19,.35,q.x);}}
 else if(L==4){m=.78+.44*H(4.);}
 else if(L==5){m=(.68+.38*smoothstep(.04,.25,fract(u.x*2.)))*(.86+.18*H(12.)+.12*cos(37.699*u.y));c=mix(c,vec3(.62,.55,.36),rivet*.75);}
 else if(L==6){x=fract(u.y+sin(u.x*1.5708)*.13);m=.58+.68*smoothstep(.85,.98,x);a=.18*smoothstep(.92,.99,x);}
 // Película de petróleo: interferencia tenue entre dos bandas curvas sobre el negro.
 else if(L==34){x=sin(u.y*6.283+sin(u.x*3.1416));c=mix(vec3(.07,.055,.1),vec3(.23,.38,.4),smoothstep(.68,.98,x));}
 else if(L==7){m=1.+.2*step(.9,H(3.));a=.48;}
 // Camino oscuro y juntas: un reborde estrecho entre el árido y el corte.
 else if(L==8){m=(.82+.17*r+.16*H(9.))*(.73+.27*smoothstep(.03,.16,q.y));}
 else if(L==9){x=fract(u.y*2.);m=.66+.46*smoothstep(.56,.9,x);a=.54+.26*x;}
 else if(L==10){a=1.;}
 // La placa (material 11) se dibuja en el fragmento. Su casilla aloja el cruce por encima y por debajo del hilo.
 else if(L==11){vec2 yarn=cos(u*37.699);m=.91+.23*mix(yarn.x,yarn.y,mod(floor(u.x*6.)+floor(u.y*6.),2.));}
 // Teja: lomo curvo, arcilla y sombra en el solape.
 else if(L==12){x=fract(u.x*2.5);c=vec3(.76,.36,.2)*(.61+.5*sin(x*3.1416))*(.88+.24*H(8.))*mix(.72,1.,smoothstep(.02,.13,q.y));}
 // Zinc: faceta plegada con manchas interrumpidas y una veta que sigue el canal.
 else if(L==13||L==26){x=fract(u.x*5.);c=mix(vec3(.62,.67,.68)*(.66+.34*x),vec3(.5,.27,.14),.7*(L==13?rust:step(.52,H(2.5))*H(8.)));c=mix(c,vec3(.86,.76,.48),rivet*.6);}
 // Vidrio oscuro: brillo vertical y montantes dentro de la junta.
 else if(L==14){m=.54+.46*smoothstep(.015,.077,min(q.x,q.y));c=vec3(.15,.31,.4)+.22*step(.92,r)+.25*smoothstep(.45,.8,q.x);a=.18;}
 else if(L==15){c=(.55+.45*cos(6.28*(vec3(0.,.33,.67)+floor(u.y*2.)*.19+tile.x*.31)))*(.75+.25*step(.3,fract(u.y*8.)));a=.9;}
 else if(L==16||L==25){c=vec3(L==16?.6:.52)*(.82+.25*H(2.5))*(1.-.3*step(.93,H(7.)));if(LINE(.028))c*=.64;}
 else if(L==17){c=mix(vec3(.53,.38,.2),vec3(.37,.26,.13),step(.5,fract(u.y*1.5+r*.4)))*(.9+.2*H(5.));c*=.89+.2*H(12.);}
 else if(L==18){c=mix(vec3(.24,.56,.46),vec3(.82,1.,.94),step(.8,rand(mod(floor(u*vec2(4.,3.)),vec2(16.,12.)))));a=.45;}
 else if(L==19){c=mix(vec3(.95,.3,.06),vec3(1.,.86,.36),rand(mod(floor(u*vec2(3.,2.)),vec2(12.,8.))));a=1.;}
 // las pieles: madera en tablas, caña, muro de tierra, hierro pintado, acero, aluminio, flores, musgo
 else if(L==20){float fold=cos(6.283*u.x*3.);c=mix(vec3(.34,.42,.44),vec3(.74,.77,.72),.5+.5*fold);c*=.82+.18*smoothstep(0.,.10,q.y);c=mix(c,vec3(.48,.33,.21),rust*.32+rivet*.38);}
 else if(L==21){x=floor(u.x*4.);c=vec3(.5,.36,.22)*(.78+.34*rand(vec2(x,floor(u.y*.5+rand(vec2(x,1.))))))*(.93+.07*sin(u.y*50.+x*2.))*(fract(u.x*4.)<.07?.55:1.);}
 else if(L==22){x=fract(u.x*3.);c=vec3(.66,.62,.3)*(.55+.5*sin(x*3.14))*(.9+.2*rand(vec2(floor(u.x*3.),2.)))*(fract(u.y*1.5+rand(vec2(floor(u.x*3.),5.)))<.05?.55:1.);}
 else if(L==23){x=fract(u.y*3.+.16*sin(u.x*3.1416));c=mix(vec3(.36,.33,.32),vec3(.76,.67,.54),smoothstep(.06,.35,x))*(.84+.24*H(9.));c+=.32*step(.9,x)*step(.7,H(5.));}
 // Hierro pintado: un pliegue largo con pintura retenida junto al borde.
 else if(L==24){x=fract(u.x*2.);m=.66+.43*smoothstep(.06,.38,x);c=mix(vec3(.33,.58,.48),vec3(.42,.26,.14),rust*H(8.));}
 // Acero oscuro y aluminio fresado: veta longitudinal y pasadas de herramienta.
 else if(L==27){c=vec3(.29,.39,.52);m=.73+.32*smoothstep(.17,.65,q.x)+.12*cos(50.265*u.x);if(LINE(.03))m*=.65;}
 else if(L==28){c=vec3(.78,.84,.86);m=.87+.12*cos(50.265*u.y)+.08*H(12.);if(LINE(.03))m*=.72;}
 else if(L==31){c=mix(vec3(.23,.48,.32)*(.74+.42*H(4.)),vec3(.94,.51,.73),step(.9,H(7.))*(.5+.5*H(11.)));}
 else if(L==32){c=mix(vec3(.36,.28,.16),vec3(.54,.57,.26),H(4.))*(.76+.42*H(11.));}
 o=vec4(c*m,a);}`;
// La pasada posterior. Lleva la máquina del lienzo propio al Visor y, con uOn, oscurece lo que queda detrás de
// algo cercano (el promedio de la profundidad de alrededor, que en un plano inclinado se cancela) y traza una
// línea donde la profundidad salta: las capas de la maraña se separan. La profundidad es lineal (la vista no
// tiene fuga).
export const MACHINE_POST = '#version 300 es\n precision highp float;uniform sampler2D uC,uD;uniform vec3 uPx;uniform float uOn;out vec4 o;\n void main(){vec2 v=gl_FragCoord.xy*uPx.xy;vec4 c=texture(uC,v);if(uOn>.5&&c.a>.01){float d=texture(uD,v).r,s=0.,e=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 k=vec2(cos(a),sin(a))*uPx.xy;s+=texture(uD,v+k*uPx.z).r;e=max(e,d-texture(uD,v+k*1.3).r);}c.rgb*=1.-.36*clamp((d-s/8.)*300.,0.,1.);c.rgb*=1.-.4*smoothstep(.0012,.004,e);}o=c;}';
/* Nombres abreviados de uniformes y atributos compartidos con `renderer.js`. */
export const SHADER_UNIFORMS: Record<string, string> = {
  uState: 'V', uShift: 'W', uTime: 'T',
  uForward: 'u2', uLF: 'uk', uPass: 'ud', uIso: 'un',
  uRight: 'u0', uUp: 'u1', uTarget: 'u3', uScale: 'u4', uFollow: 'ua', uMount: 'ub', uGrow: 'ue',
  uLR: 'ui', uLU: 'uj', uLT: 'ul', uLS: 'um', uRot: 'uo', uPiv: 'up', uZones: 'uq', uMove: 'ur', uSkin: 'us',
  uPicking: 'A', uSelected: 'B', uHovered: 'C', uFocus: 'M', uLite: 'P', uFx: 'R', uKind: 'X', uTint: 'Y', uSolar: 'Z', uAtlas: 'a', uSM: 'b',
};
export const SHADER_ATTRS: readonly string[] = ['a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8'];
const VARYINGS: Record<string, string> = {
  vMeta: 'D', vZone: 'E', vColor: 'F', vFace: 'G', vNormal: 'H', vLay: 'I', vMember: 'J',
  vUV: 'K', vS: 'L', vG: 'N', vH: 'O', vD: 'Q', vB: 'S', vL: 'U',
};
const ATTRS: Record<string, string> = {
  aPos: 'a0', aNormal: 'a1', aUV: 'a2', aCenter: 'a3', aX: 'a4', aY: 'a5', aZ: 'a6', aColor: 'a7', aMeta: 'a8',
};
const V_LOCAL: Record<string, string> = {
  zoneOf: 'v', mem: 'j', id: 'a', fl: 'b', pc: 'c', mz: 'd', zq: 'f', zi: 'h', sh: 'i', zs: 'n', hz: 'o', iz: 'q', ir: 'r', gp: 't', tt: 'u', me: 'x', ratio: 'y',
};
const F_LOCAL: Record<string, string> = {
  outColor: 'o', rand: 'r', col: 'q', lit: 'l', edge: 'e', flow: 'w', mono: 'm', calm: 'd',
  lamp: 'h', spec: 'k', gloss: 'j', layer: 'v', shade: 'u', selected: 's', hovered: 'y',
  T: 'x', st: 's0', pc: 'p0', sh: 'h0', dk: 'd0', on: 'n0', ci: 'c0', op: 'o0', tn: 't0', fr: 'f0',
};
const A_LOCAL: Record<string, string> = {
  rand: 'n', brick: 'b', rivet: 'v', rust: 's', tile: 't', yarn: 'd', fold: 'f', LINE: 'G', row: 'e', bk: 'i', bq: 'j',
};
const applyAlias = (source: string, map: Record<string, string>) =>
  source.replace(new RegExp('(?<!\\.)\\b(?:' + Object.keys(map).join('|') + ')\\b', 'g'), name => map[name]);
/** Conserva las líneas del preprocesador. Entre instrucciones GLSL, el delimitador ya separa los tokens. */
export function bare(source: string) {
  const isV = source.includes('gl_Position') && source.includes('aPos');
  const isF = source.includes('outColor');
  const isA = source.includes('#define H(k)');
  if (isV) source = applyAlias(source, { ...VARYINGS, ...SHADER_UNIFORMS, ...ATTRS, ...V_LOCAL });
  else if (isF) source = applyAlias(source, { ...VARYINGS, ...SHADER_UNIFORMS, ...F_LOCAL });
  else if (isA) source = applyAlias(source, A_LOCAL);
  else source = applyAlias(source, { ...VARYINGS, ...ATTRS });
  const lines = source.split('\n').map(line => line.replace(/\/\/.*$/, '').trim()).filter(Boolean);
  let out = lines.map((line, i) => {
    const next = lines[i + 1];
    if (!next || (!line.startsWith('#') && !next.startsWith('#') && /[;{}]$/.test(line))) return line;
    return line + '\n';
  }).join('');
  if (isV) {
    out = out
      .replace('precision highp float;', '')
      .replace(
        'layout(location=0)in vec3 a0;layout(location=1)in vec3 a1;layout(location=2)in vec2 a2;layout(location=3)in vec3 a3;layout(location=4)in vec3 a4;layout(location=5)in vec3 a5;layout(location=6)in vec3 a6;layout(location=7)in vec3 a7;layout(location=8)in vec3 a8;',
        'in vec3 a0,a1,a3,a4,a5,a6,a7,a8;in vec2 a2;',
      )
      .replace(/texelFetch\(V,ivec2\(int\((.+?)\+\.5\),(\d+)\),0\)/g, 'fs($1,$2)')
      .replace(/texelFetch\(V,ivec2\((\d+),(\d+)\),0\)/g, 'fs($1.,$2)')
      .replace(/texelFetch\(W,ivec2\(int\((.+?)\+\.5\),0\),0\)/g, 'ft($1)')
      .replace(/texelFetch\(W,ivec2\((\d+),0\),0\)/g, 'ft($1.)')
      .replace(/texelFetch\(W,ivec2\(([^,]+),0\),0\)/g, 'ft(float($1))')
      .replace('void main(){', 'vec4 fs(float x,int y){return texelFetch(V,ivec2(int(x+.5),y),0);}vec4 ft(float x){return texelFetch(W,ivec2(int(x+.5),0),0);}void main(){');
  } else if (isF) {
    out = out
      .replace(/texelFetch\(V,ivec2\(int\((.+?)\+\.5\),(\d+)\),0\)/g, 'fs($1,$2)')
      .replace(/texelFetch\(V,ivec2\((\d+),(\d+)\),0\)/g, 'fs($1.,$2)')
      .replace('void main(){', 'vec4 fs(float x,int y){return texelFetch(V,ivec2(int(x+.5),y),0);}void main(){');
  } else if (isA) {
    out = out
      .replace('n(mod(floor(u*vec2(4.,3.)),vec2(16.,12.)))', 'H(vec2(4.,3.))')
      .replace('n(mod(floor(u*vec2(3.,2.)),vec2(12.,8.)))', 'H(vec2(3.,2.))')
      .replace(/\bsmoothstep\b/g, 'S')
      .replace('#define H(', '#define S smoothstep\n#define H(');
  }
  return out;
}
/* Todos los shaders de la máquina, como viajan, para su cota. */
export const MACHINE_SHADERS = [MACHINE_VERTEX, MACHINE_FRAGMENT, MACHINE_ATLAS, MACHINE_POST].map(bare);
