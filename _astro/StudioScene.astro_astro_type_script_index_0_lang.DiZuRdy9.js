import{Z as ce,a5 as st,B as ft,b5 as $e,aZ as C,bz as ue,V as f,aY as it,aX as _e,bA as ht,bc as B,w as Ze,aK as k,bk as dt,bB as pt,f as P,n as j,b3 as mt,W as vt,bC as gt,g as xt,bD as wt,L as bt,R as Tt,C as yt,A as rt,a as Mt,N as Ct,bE as St,a$ as _t,bb as At,bF as Pt,b0 as Se,S as Je,bG as Rt,b9 as Dt,q as Et,z as Ft,a4 as m,Q as et}from"./three.module.D8EHjK5C.js";import{m as zt}from"./studio-env.Bn5NiLgs.js";const Ut=`// Frosted dispersive glass. Written for this site.
// Refracts the pre-rendered scene behind the shape, splits it into RGB,
// frosts it with drifting value noise, then adds an environment reflection,
// a soft highlight and a bright rim on the bevels.
uniform sampler2D sceneBehind;
uniform vec2 sceneSize;
uniform samplerCube studio;
uniform float frost;
uniform float glassTime;
uniform vec3 glassTint;
varying vec3 vNormal;
varying vec3 vViewPos;
varying vec2 vUv;

float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float valueNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x),
             mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vViewPos);
  vec2 screen = gl_FragCoord.xy / sceneSize;

  // Patchy frost: some areas clear, some milky.
  float frostMask = valueNoise(vUv * 6. + glassTime * .03) * .65 + valueNoise(vUv * 11.) * .35;
  float blur = frost * smoothstep(.35, .85, frostMask);

  // Thicker glass at the bevels bends the light further.
  float bevel = clamp(1. - n.z, 0., 1.);
  vec2 bend = n.xy * (.085 + .11 * bevel);

  vec3 refracted = vec3(0.);
  const int TAPS = 7;
  float spin = hash12(gl_FragCoord.xy) * 6.2831;
  for (int i = 0; i < TAPS; i++) {
    float k = float(i) / float(TAPS);
    float ang = spin + float(i) * 2.39996; // golden angle
    vec2 jitter = vec2(cos(ang), sin(ang)) * sqrt(k + .05) * blur * .03;
    vec2 base = screen - bend + jitter;
    refracted.r += texture2D(sceneBehind, base + bend * .02).r;
    refracted.g += texture2D(sceneBehind, base - bend * .06).g;
    refracted.b += texture2D(sceneBehind, base - bend * .15).b;
  }
  refracted /= float(TAPS);

  float facing = clamp(dot(v, n), 0., 1.);
  float fres = .04 + .96 * pow(1. - facing, 5.);
  vec3 reflected = textureCube(studio, reflect(-v, n)).rgb;

  vec3 lightDir = normalize(vec3(-.6, .7, .5));
  float hl = pow(max(dot(n, normalize(lightDir + v)), 0.), mix(420., 60., blur));
  float rim = pow(bevel, 2.5) * .35;

  vec3 col = refracted * glassTint * .95;
  col = mix(col, reflected, clamp(fres * .85 + .08, 0., 1.));
  col += vec3(hl * (1.2 - blur)) + rim * vec3(.75, .82, 1.);
  col /= 1. + max(max(col.r, max(col.g, col.b)) - 1., 0.) * .5;
  gl_FragColor = vec4(col, 1.);
}
`;class L{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Bt=new st(-1,1,1,-1,0,1);class kt extends ft{constructor(){super(),this.setAttribute("position",new $e([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new $e([0,2,0,0,2,0],2))}}const Nt=new kt;class Ae{constructor(e){this._mesh=new ce(Nt,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Bt)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class at extends L{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof C?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=ue.clone(e.uniforms),this.material=new C({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Ae(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}const Lt=`
  uniform sampler2D prev;
  uniform vec2 texel;
  uniform vec2 pointer;
  uniform vec2 push;
  uniform float aspect;
  uniform float fade;
  uniform float dt;
  varying vec2 vUv;
  void main() {
    vec2 vel = texture2D(prev, vUv).xy;
    // Self-advection: look upstream.
    vec2 from = vUv - vel * dt * .12;
    vec2 carried = texture2D(prev, from).xy;
    // A little swirl from the neighbours keeps it from looking like a stamp.
    vec2 l = texture2D(prev, from - vec2(texel.x, 0.)).xy;
    vec2 r = texture2D(prev, from + vec2(texel.x, 0.)).xy;
    vec2 d = texture2D(prev, from - vec2(0., texel.y)).xy;
    vec2 u = texture2D(prev, from + vec2(0., texel.y)).xy;
    float twist = (r.y - l.y) - (u.x - d.x);
    carried += vec2(-twist, twist) * .06 * vec2(1., -1.);
    carried = mix(carried, (l + r + d + u) * .25, .2) * fade;
    vec2 off = (vUv - pointer) * vec2(aspect, 1.);
    carried += push * exp(-dot(off, off) / .006);
    gl_FragColor = vec4(clamp(carried, -2., 2.), 0., 1.);
  }
`;function It(c){const e=()=>new B(128,128,{type:k,minFilter:Ze,magFilter:Ze,depthBuffer:!1});let t=e(),i=e();const r={value:t.texture},s={prev:{value:t.texture},texel:{value:new f(1/128,1/128)},pointer:{value:new f(.5,.5)},push:{value:new f},aspect:{value:1},fade:{value:.97},dt:{value:1/60}},o=new C({uniforms:s,fragmentShader:Lt,vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",depthTest:!1,depthWrite:!1}),u=new ce(new it(2,2),o);u.frustumCulled=!1;const n=new _e,S=new ht;n.add(u);const h=new f,w=new f;let v=!1;return{texture:r,move(y,b){h.set(y*.5+.5,b*.5+.5),v||(w.copy(h),v=!0)},step(y,b){if(!v)return;const _=Math.max(1,Math.round(160*Math.min(1,b))),M=Math.max(1,Math.round(160*Math.min(1,1/b)));(t.width!==_||t.height!==M)&&(t.setSize(_,M),i.setSize(_,M),s.texel.value.set(1/_,1/M));const Y=h.clone().sub(w);s.push.value.copy(Y).multiplyScalar(Math.min(60,1/Math.max(y,.001))*.35).clampScalar(-1.5,1.5),s.pointer.value.copy(h),w.copy(h),s.aspect.value=b,s.dt.value=y*60,s.fade.value=Math.exp(-y*1.8),s.prev.value=t.texture;const F=c.getRenderTarget();c.setRenderTarget(i),c.render(n,S),c.setRenderTarget(F),[t,i]=[i,t],r.value=t.texture},dispose(){u.geometry.dispose(),o.dispose(),t.dispose(),i.dispose()}}}const le={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class tt extends L{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){const r=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let o,u;this.inverse?(o=0,u=1):(o=1,u=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),s.buffers.stencil.setFunc(r.ALWAYS,o,4294967295),s.buffers.stencil.setClear(u),s.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(r.EQUAL,1,4294967295),s.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),s.buffers.stencil.setLocked(!0)}}class Ot extends L{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class Gt{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){const i=e.getSize(new f);this._width=i.width,this._height=i.height,t=new B(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:k}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new at(le),this.copyPass.material.blending=dt,this.timer=new pt}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());const t=this.renderer.getRenderTarget();let i=!1;for(let r=0,s=this.passes.length;r<s;r++){const o=this.passes[r];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(r),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),o.needsSwap){if(i){const u=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(u.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(u.EQUAL,1,4294967295)}this.swapBuffers()}tt!==void 0&&(o instanceof tt?i=!0:o instanceof Ot&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){const t=this.renderer.getSize(new f);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;const i=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(i,r),this.renderTarget2.setSize(i,r);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(i,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Vt extends L{constructor(e,t,i=null,r=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=r,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new P}render(e,t,i){const r=e.autoClear;e.autoClear=!1;let s,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=r}}const Qt={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new P(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class N extends L{constructor(e,t=1,i,r){super(),this.strength=t,this.radius=i,this.threshold=r,this.resolution=e!==void 0?new f(e.x,e.y):new f(256,256),this.clearColor=new P(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new B(s,o,{type:k}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){const w=new B(s,o,{type:k});w.texture.name="UnrealBloomPass.h"+h,w.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(w);const v=new B(s,o,{type:k});v.texture.name="UnrealBloomPass.v"+h,v.texture.generateMipmaps=!1,this.renderTargetsVertical.push(v),s=Math.round(s/2),o=Math.round(o/2)}const u=Qt;this.highPassUniforms=ue.clone(u.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new C({uniforms:this.highPassUniforms,vertexShader:u.vertexShader,fragmentShader:u.fragmentShader}),this.separableBlurMaterials=[];const n=[6,10,14,18,22];s=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(n[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new f(1/s,1/o),s=Math.round(s/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const S=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=S,this.bloomTintColors=[new j(1,1,1),new j(1,1,1),new j(1,1,1),new j(1,1,1),new j(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=ue.clone(le.uniforms),this.blendMaterial=new C({uniforms:this.copyUniforms,vertexShader:le.vertexShader,fragmentShader:le.fragmentShader,premultipliedAlpha:!0,blending:mt,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new P,this._oldClearAlpha=1,this._basic=new vt,this._fsQuad=new Ae(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(i,r);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(i,r),this.renderTargetsVertical[s].setSize(i,r),this.separableBlurMaterials[s].uniforms.invSize.value=new f(1/i,1/r),i=Math.round(i/2),r=Math.round(r/2)}render(e,t,i,r,s){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let u=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=u.texture,this.separableBlurMaterials[n].uniforms.direction.value=N.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[n]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=N.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[n]),e.clear(),this._fsQuad.render(e),u=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){const t=[],i=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(i*i))/i);return new C({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new f(.5,.5)},direction:{value:new f(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {

					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;

					for ( int i = 1; i < KERNEL_RADIUS; i ++ ) {

						float x = float( i );
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * w;

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new C({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}}N.BlurDirectionX=new f(1,0);N.BlurDirectionY=new f(0,1);const ne={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class qt extends L{constructor(){super(),this.isOutputPass=!0,this.uniforms=ue.clone(ne.uniforms),this.material=new gt({name:ne.name,uniforms:this.uniforms,vertexShader:ne.vertexShader,fragmentShader:ne.fragmentShader}),this._fsQuad=new Ae(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},xt.getTransfer(this._outputColorSpace)===wt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===bt?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Tt?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===yt?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===rt?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Mt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Ct?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===St&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}function Ht(c,e){const t=new _t({canvas:e,antialias:!0});t.setPixelRatio(Math.min(devicePixelRatio,1.6)),t.toneMapping=rt;const i=new _e,r=new st(-1,1,1,-1,.01,20);r.position.z=4;const s=new At;s.moveTo(-.7,.74);for(const[a,l]of[[.7,.74],[.7,.44],[-.25,-.44],[.7,-.44],[.7,-.74],[-.7,-.74],[-.7,-.44],[.25,.44],[-.7,.44]])s.lineTo(a,l);s.closePath();const o=new Pt(s,{depth:.34,bevelEnabled:!0,bevelThickness:.055,bevelSize:.061,bevelSegments:4});o.center();const u=document.createElement("canvas"),n=u.getContext("2d"),S=new Se(u);S.colorSpace=Je;const h={value:0},w={value:1},v=It(t),y={value:new f},b=document.createElement("canvas");b.width=1536,b.height=320;const _=new Se(b),M=document.createElement("canvas"),Y=document.documentElement.lang.startsWith("zh"),F=[c.querySelector("h1").textContent.trim(),"IZ","DESIGN",Y?"建筑设计":"ARCHITECTURE",Y?"数字产品":"DIGITAL PRODUCTS","AUCKLAND"];M.width=1024,M.height=F.length*64;const fe=new Se(M),he={value:0};function Pe(){const a=M.getContext("2d");a.clearRect(0,0,M.width,M.height),a.font="680 54px "+getComputedStyle(c).fontFamily,a.fillStyle="white",a.textAlign="center",F.forEach((x,d)=>a.fillText(x,512,d*64+51,960)),fe.needsUpdate=!0;const l=b.getContext("2d");l.clearRect(0,0,b.width,b.height),l.font="720 290px "+getComputedStyle(c).fontFamily,l.fillStyle="white",l.textAlign="center",l.fillText("WORKS",768,264,1440),_.needsUpdate=!0}Pe();const Re={value:0},De={value:new P},de={value:null},pe={value:null},Ee={value:new f(1,1)},me={value:0},ot=`
    uniform sampler2D coverA,coverB;
    uniform vec2 coverAspect;
    uniform float coverMix;
    uniform vec3 workTint;
    uniform float sceneTime;
    uniform float screenAspect;
    uniform vec2 wallEye;
    uniform sampler2D chapterMap;
    uniform sampler2D signatureMap;
    uniform float titleTravel;
    uniform float chapter;
    uniform sampler2D flow;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float wallWord(vec2 uv,float index){
      float count=${F.length}.0;
      return texture2D(signatureMap,vec2(uv.x,1.-(mod(index,count)+1.-uv.y)/count)).a;
    }
    float pattern(vec2 uv, float key, float t){
      vec2 p=uv*vec2(screenAspect,1.);
      float mode=mod(key,3.);
      if(mode<1.)return smoothstep(.62,.95,sin((p.x+.15*sin(p.y*18.+t*.2))*185.));
      if(mode<2.)return hash(floor(p*160.)+floor(t*1.2));
      float contour=sin(24.*length(p-vec2(.56,.43)) + 3.*sin(p.y*13.+t*.35));
      return smoothstep(.81,.98,contour);
    }
    float gridLine(vec2 cell,float weight){
      vec2 width=max(fwidth(cell),vec2(.0001));
      vec2 d=abs(fract(cell+.5)-.5)/width;
      return 1.-smoothstep(weight,weight+1.,min(d.x,d.y));
    }
    vec3 softCover(sampler2D cover,vec2 uv){
      vec2 size=max(vec2(textureSize(cover,0)),vec2(1.));
      float level=max(0.,log2(max(size.x,size.y)/56.));
      vec2 offset=exp2(level)*.75/size;
      return .25*(textureLod(cover,uv+offset,level).rgb
                 +textureLod(cover,uv-offset,level).rgb
                 +textureLod(cover,uv+vec2(offset.x,-offset.y),level).rgb
                 +textureLod(cover,uv+vec2(-offset.x,offset.y),level).rgb);
    }
    vec3 wall(vec2 uv){
      // Intersect a perspective ray with the inside of a cylindrical wall.
      vec3 eye=vec3(wallEye,.99);
      vec3 ray=normalize(vec3((uv-.5)*vec2(screenAspect,1.)*1.82,-1.));
      float aa=dot(ray.xz,ray.xz),bb=dot(eye.xz,ray.xz);
      float travel=(-bb+sqrt(bb*bb+aa*(4.-dot(eye.xz,eye.xz))))/aa;
      vec3 hit=eye+travel*ray;
      vec2 surface=vec2(2.*atan(hit.x,-hit.z),hit.y);
      vec2 tile=surface*2.05;
      // Adjacent panels are either a single face or four quarter-size faces.
      vec2 parent=tile*.5;
      float divisions=1.+step(.5,hash(floor(parent)+19.));
      vec2 panel=parent*divisions;
      vec2 panelUv=fract(panel);
      vec2 cell=floor(parent)*2.+floor(fract(parent)*divisions);
      vec2 pixel=max(fwidth(parent)*divisions,vec2(.00001));
      float seed=hash(cell);
      float phase=sceneTime*.31+seed*3.;
      float epoch=floor(phase);
      float gate=smoothstep(.0,.2,fract(phase))*(1.-smoothstep(.62,.96,fract(phase)));
      float pulse=gate*smoothstep(.42,.9,hash(cell+epoch));
      vec2 velocity=texture2D(flow,uv).rg;
      float grain=pattern(surface*.37+.022*velocity,floor(hash(cell+epoch+11.)*9.),sceneTime);
      // Each wall panel switches between cool noise, monochrome and coloured light.
      float cycle=sceneTime*.23+seed*.74;
      float mode=mod(floor(cycle),3.);
      float blend=smoothstep(.68,1.,fract(cycle));
      float wave=.5+.5*sin(surface.x*2.4+surface.y*1.7+sceneTime*.49);
      vec3 cool=mix(vec3(.011,.018,.029),vec3(.033,.069,.091),wave);
      vec3 mono=vec3(.016,.021,.027)*(.7+.8*grain);
      vec3 colour=mix(vec3(.026,.039,.076),vec3(.039,.089,.108),wave);
      vec3 light=mode<1.?mix(cool,mono,blend):(mode<2.?mix(mono,colour,blend):mix(colour,cool,blend));
      float spill=exp(-1.9*dot(uv-vec2(.5,.46),uv-vec2(.5,.46)));
      light+=workTint*smoothstep(.42,.95,chapter)*spill*(.28+.16*seed);
      // Map the lettering onto the wall so it follows the arc, including inside the glass.
      float span=min(8.2,screenAspect*5.35)*1.10;
      float t=titleTravel;
      float travelAcross=.85*(1.-smoothstep(.02,.26,t))-.85*smoothstep(.78,1.,t);
      vec2 band=vec2(.5+surface.x/span-travelAcross,
                     .5+(surface.y-.48-.12*surface.x)/max(.42,span*.27));
      float inside=step(0.,band.x)*step(band.x,1.)*step(0.,band.y)*step(band.y,1.);
      float ink=texture2D(chapterMap,clamp(band,0.,1.)).a*inside;
      float entry=smoothstep(.03,.23,t)*smoothstep(.22,.27,chapter);
      float exit=1.-smoothstep(.83,1.,t);
      // Text modulates the panel pigment before lighting, grain and grid seams.
      float glyph=ink*entry*exit;
      vec3 pigment=mix(light, vec3(.84,.93,1.)+light*2., glyph);
      float exposure=.055+.19*seed+.30*pulse*grain;
      vec3 result=vec3(.003)+pigment*(exposure+.17*pulse*grain+.16*glyph);
      // Change the typography across the wall as one composition.
      float beat=floor(sceneTime);
      float typeMode=floor(hash(vec2(beat,73.))*3.);
      float signatureInk=0.;
      if(typeMode<1.){
        vec2 rows=surface*vec2(.52,2.55);
        rows.x+=.10*sin(floor(rows.y)*3.+sceneTime);
        vec2 letters=fract(rows)*1.3;
        signatureInk=wallWord(letters,floor(rows.y)+floor(beat/3.))
                    *step(letters.x,1.)*step(letters.y,1.);
      }else if(typeMode<2.){
        vec2 rows=surface*vec2(.26,1.24)+.5;
        float row=floor(rows.y);
        rows.x+=sign(row)*sceneTime*.05;
        vec2 letters=fract(rows);
        signatureInk=wallWord(letters,floor(rows.y)+floor(beat/3.))
                    *step(.5,abs(row));
      }else{
        float zoom=1.3+4.8*seed;
        vec2 fragment=vec2(panelUv.x-.5,fract(panelUv.y-sceneTime*.5*seed)-.5)*zoom;
        vec2 letters=vec2(.5+fragment.x*.18,.5+fragment.y);
        signatureInk=wallWord(letters,floor(seed*${F.length}.0)+floor(beat/3.))
                    *step(0.,letters.y)*step(letters.y,1.);
      }
      result+=vec3(.065,.079,.10)*signatureInk*(.50+.5*seed)*(1.-smoothstep(.01,.22,chapter));
      vec2 wallUV=surface/5.6;
      vec2 uvA=.5+wallUV*vec2(1.,coverAspect.x);
      vec2 uvB=.5+wallUV*vec2(1.,coverAspect.y);
      float wipe=smoothstep(uv.x-.03,uv.x+.03,coverMix*1.06-.03);
      vec3 printColour=mix(softCover(coverA,uvA),softCover(coverB,uvB),wipe);
      float works=smoothstep(.58,.98,chapter);
      float luma=dot(printColour,vec3(.2126,.7152,.0722));
      vec3 printInk=max(vec3(0.),mix(vec3(luma),printColour,1.55));
      float screenGrain=.90+.10*hash(gl_FragCoord.xy);
      vec3 litPrint=printInk/(1.+printInk)*(.19+.14*seed)*screenGrain;
      result=mix(result,result*mix(.32,1.,glyph)+litPrint,works);
      vec2 pool=surface-vec2(-.54,.46);
      float introLight=exp(-dot(pool*vec2(.59,.76),pool*vec2(.59,.76)));
      float ice=smoothstep(.32,.86,wave);
      vec3 introColour=mix(vec3(.020,.024,.135),vec3(.030,.071,.099),ice);
      introColour=mix(introColour,vec3(.052,.025,.128),.36*seed*(1.-ice));
      result+=introColour*introLight*(.58+.42*seed)*(1.-smoothstep(.10,.70,chapter));
      float lattice=gridLine(parent*4.,.12);
      result*=1.-.42*glyph*lattice;
      result+=(vec3(.024,.029,.034)+.08*light)*lattice;
      // A fine screen of lit centres and dark gaps covers the whole curved wall.
      vec2 fineCell=surface*54.;
      float centre=1.-smoothstep(.33,.58,length(fract(fineCell)-.5));
      vec2 footprint=fwidth(fineCell);
      float unresolved=smoothstep(.34,.70,max(footprint.x,footprint.y));
      result*=mix(.63+.15*centre,.73,unresolved);
      // Fall off toward individual panel edges before cutting the recessed seam.
      float faceLight=1.-smoothstep(.15,.70,length(panelUv-.5));
      result*=mix(.68,1.,faceLight);
      vec2 inset=min(panelUv,1.-panelUv);
      vec2 face=smoothstep(pixel*.2,pixel*.95+.005*divisions,inset);
      // Give the larger panel boundaries their own recessed black joint.
      vec2 parentInset=min(fract(parent),1.-fract(parent));
      vec2 joint=smoothstep(vec2(.008),vec2(.014)+fwidth(parent)*.65,parentInset);
      vec2 crossDist=abs(fract(tile*.5+.5)-.5)/max(fwidth(parent),vec2(.00001));
      float crossMark=(1.-smoothstep(.3,1.,min(crossDist.x,crossDist.y)))*
                      (1.-smoothstep(2.,3.,max(crossDist.x,crossDist.y)));
      result=mix(vec3(.0009,.0012,.0016),result,face.x*face.y*joint.x*joint.y)+vec3(.013)*crossMark;
      vec2 edgeDistance=min(uv,1.-uv);
      vec2 falloff=smoothstep(vec2(0.),vec2(.24,.20),edgeDistance);
      float radial=1.-smoothstep(.06,.60,length(uv-.5));
      float shade=mix(falloff.x*falloff.y,radial,works);
      result=mix(vec3(.0015,.0022,.0035),result,shade);
      vec4 lettering=texture2D(paper,uv);
      return mix(result,lettering.rgb,lettering.a);
    }`,Fe=zt(Rt),I=new B(1,1,{type:k,depthBuffer:!1}),K=new C({uniforms:{sceneBehind:{value:I.texture},sceneSize:{value:new f},studio:{value:Fe},frost:{value:.35},glassTime:h,glassTint:{value:new P(1,1,1)}},vertexShader:`varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewPos;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        vUv=uv;
        // A slight crown rolls the reflected wall across the broad front face.
        vec3 faceNormal=normalize(normal+vec3(position.xy*.105*max(normal.z,0.),0.));
        vNormal=normalMatrix*faceNormal;vViewPos=-view.xyz;
        gl_Position=projectionMatrix*view;
      }`,fragmentShader:Ut}),z=new ce(o,K);i.add(z);const O=new ce(new it(2,2),new C({uniforms:{signatureMap:{value:fe},titleTravel:he,coverA:de,coverB:pe,coverMix:me,coverAspect:Ee,workTint:De,paper:{value:S},sceneTime:h,flow:v.texture,screenAspect:w,wallEye:y,chapter:Re,chapterMap:{value:_}},vertexShader:"varying vec2 coords;void main(){coords=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform sampler2D paper;varying vec2 coords;
        ${ot}
        void main(){gl_FragColor=vec4(wall(coords),1.);
        #include <colorspace_fragment>
        }`}));O.position.z=-.75;const ze=new _e;ze.add(O),i.background=I.texture;const A=new Gt(t);A.addPass(new Vt(i,r));const Ue=a=>new at({uniforms:{tDiffuse:{value:null},flow:{value:v.texture.value}},vertexShader:"varying vec2 coords;void main(){coords=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform sampler2D tDiffuse;uniform sampler2D flow;varying vec2 coords;
      void main(){
        vec2 speed=clamp(texture2D(flow,coords).xy,vec2(-2.),vec2(2.));
        vec4 sceneColor=texture2D(tDiffuse,coords+speed*${a?"-0.001":"0.01"});
        gl_FragColor=vec4(sceneColor.rgb*${a?"1.0":"(1.0+.12*smoothstep(0.,1.,length(speed)))"},sceneColor.a);
      }`}),X=Ue(!1),$=Ue(!0);A.addPass(X);const Be=new N(new f(1,1),.13,.08,1.08);A.addPass(Be),A.addPass($);const ke=new qt;A.addPass(ke);let Z=!0,G=!1,V=0;const g=matchMedia("(prefers-reduced-motion: reduce)"),R=new f,Q=new f,nt=new et,Ne=new Dt,lt=new et;let q=!1,D=0,ve=0,Le=window.scrollY;const J=c.closest("main")?.querySelector("card-arc"),Ie=Array.from(J?.querySelectorAll(".arc-card")??[]),E=Ie.map(a=>new P(a.dataset.glow||"#8392a0")),ct=new Et,ge=new Map,Oe=Ie.map(a=>{const l=a.querySelector("img.cover");if(!l)return null;const x=l.currentSrc||l.src;let d=ge.get(x);return d||(d=ct.load(x,()=>{Z&&g.matches&&be()}),d.colorSpace=Je,d.wrapS=d.wrapT=Ft,ge.set(x,d)),d});let ee=J?.pos??0;const Ge=new P;let xe=J?.pos??0,we=performance.now();const Ve=c.closest("main")?.querySelector(".arc-stage");let te=-1;function Qe(){return Ve?m.smoothstep(1-Ve.getBoundingClientRect().top/innerHeight,0,.58):0}const qe=a=>1-m.smoothstep(a,0,.22);function se(){const a=c.clientWidth,l=c.clientHeight;if(!a||!l)return;t.setSize(a,l,!1),A.setSize(a,l),t.getDrawingBufferSize(K.uniforms.sceneSize.value);const{x,y:d}=K.uniforms.sceneSize.value;I.setSize(Math.round(x),Math.round(d));const T=a/l;w.value=T,r.left=-T,r.right=T,r.updateProjectionMatrix(),O.scale.x=T;const ie=a<680;z.position.set(0,.04,0);const U=Math.min(2,2048/Math.max(a,l));u.width=Math.round(a*U),u.height=Math.round(l*U),n.setTransform(u.width/a,0,0,u.height/l,0,0),n.clearRect(0,0,a,l);const p=c.querySelector("h1").textContent.trim(),H=getComputedStyle(c).fontFamily;n.font="680 100px "+H;const ye=Math.min(l*.37,100*a*(ie?.97:.98)/n.measureText(p).width);n.font="680 "+ye+"px "+H,n.fillStyle="#eeeeef",n.textAlign="center";const re=n.measureText(p);te=qe(Qe()),n.globalAlpha=te,n.fillText(p,a*.5,l*.5+(re.actualBoundingBoxAscent-re.actualBoundingBoxDescent)/2),n.globalAlpha=1,S.needsUpdate=!0,be()}function be(){const a=Qe();Re.value=a;const l=m.degToRad(35+18/w.value)*.5,x=l-m.degToRad(2),d=.95*Math.tan(x)/Math.tan(l);z.scale.setScalar(Math.min(.86,w.value*.83)*m.lerp(1,d,a));const T=qe(a);if(Math.abs(T-te)>.014||(T===0||T===1)&&T!==te){se();return}c.style.setProperty("--intro-opacity",String(1-a));const ie=performance.now(),U=(ie-we)/1e3,p=Math.min(.12,U);we=ie;const H=g.matches?1:Math.min(.15,U)*.16;he.value+=m.clamp(a-he.value,-H,H);const ye=q&&!g.matches?Q.x*.09:0,re=g.matches?0:a*.14-(q?Q.y*.055:0);y.value.x=m.damp(y.value.x,ye,4,p),y.value.y=m.damp(y.value.y,re,4,p);const ae=J?.pos??xe;if(E.length){ee=g.matches?ae:m.damp(ee,ae,10,p);const oe=Math.floor(ee),W=(oe%E.length+E.length)%E.length,Xe=(W+1)%E.length;de.value=Oe[W]??null,pe.value=Oe[Xe]??null;const Me=de.value?.image,Ce=pe.value?.image;Ee.value.set(Me?.height?Me.width/Me.height:1,Ce?.height?Ce.width/Ce.height:1),me.value=ee-oe,Ge.lerpColors(E[W],E[Xe],me.value),De.value.lerp(Ge,g.matches?1:1-Math.exp(-8*p))}const ut=window.scrollY-Le+(ae-xe)*220;if(Le=window.scrollY,xe=ae,g.matches)h.value=0,z.quaternion.identity();else{h.value+=U,D=m.damp(D,a,4,p),ve=m.damp(ve,m.clamp(ut/Math.max(p*60,.01),-30,30),8,p),R.multiplyScalar(Math.exp(-p));const oe=-D*(.5+ve*.06)*p;Ne.set(R.x*p,R.y*p+oe,0),z.quaternion.premultiply(nt.setFromEuler(Ne));const W=m.lerp(2,.1,D)*(1-D*.8);z.quaternion.slerp(lt,1-Math.exp(-p*W))}X.enabled=$.enabled=!g.matches,g.matches||v.step(p,w.value),X.uniforms.flow.value=$.uniforms.flow.value=v.texture.value,t.setRenderTarget(I),t.render(ze,r),t.setRenderTarget(null),A.render(p)}function He(){V=0,!(!Z||!G)&&(be(),g.matches||(V=requestAnimationFrame(He)))}function Te(){cancelAnimationFrame(V),G&&(V=requestAnimationFrame(He))}const We=a=>{const l=c.getBoundingClientRect(),x=(a.clientX-l.left)/l.width*2-1,d=(a.clientY-l.top)/l.height*2-1;if(a.pointerType==="mouse"&&G&&!g.matches&&v.move(x,-d),q&&G&&!g.matches){const T=Math.max(0,1-Math.hypot(x,d)*1.5)*(1-.8*D);R.x=m.clamp(R.x+(d-Q.y)*T*9*(1-.7*D),-5,5),R.y=m.clamp(R.y+(x-Q.x)*T*9,-5,5)}Q.set(x,d),q=!0},je=()=>{q=!1},Ye=new ResizeObserver(se),Ke=new IntersectionObserver(([a])=>{G=a.isIntersecting,we=performance.now(),Te()});return se(),c.dataset.rendered="",Ye.observe(c),Ke.observe(c),window.addEventListener("pointermove",We,{passive:!0}),window.addEventListener("blur",je),g.addEventListener("change",Te),document.fonts.ready.then(()=>{Z&&(Pe(),se())}),()=>{Z=!1,cancelAnimationFrame(V),Ye.disconnect(),Ke.disconnect(),g.removeEventListener("change",Te),window.removeEventListener("pointermove",We),window.removeEventListener("blur",je),ge.forEach(a=>a.dispose()),i.background=null,I.dispose(),_.dispose(),fe.dispose(),X.dispose(),$.dispose(),v.dispose(),Be.dispose(),ke.dispose(),A.dispose(),Fe.dispose(),o.dispose(),K.dispose(),S.dispose(),O.geometry.dispose(),O.material.dispose(),t.dispose()}}class Wt extends HTMLElement{cleanup;connectedCallback(){const e=this.querySelector(".opening"),t=e.querySelector("span"),i=t.textContent;if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!document.documentElement.dataset.introSeen){document.documentElement.dataset.introSeen="1",this.dataset.intro="";const r=performance.now(),s=()=>{if(!this.isConnected)return;const o=performance.now()-r;t.textContent=Array.from(i,(u,n)=>u===" "||o>350+n*75?u:"IZSABELNG"[(Math.floor(o/90)+n*3)%9]).join(""),o<1500&&requestAnimationFrame(s)};s(),e.addEventListener("animationend",o=>{o.target===e&&delete this.dataset.intro})}try{this.cleanup=Ht(this,this.querySelector("canvas"))}catch{delete this.dataset.rendered}}disconnectedCallback(){this.cleanup?.(),delete this.dataset.rendered}}customElements.get("studio-scene")||customElements.define("studio-scene",Wt);
