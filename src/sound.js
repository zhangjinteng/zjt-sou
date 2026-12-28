// Short procedural effects. Reuse the noise sample and let the audio clock
// schedule transients so bursts stay crisp even on slower frames.
const spacing = { fire:.025, enemy:.09, hit:.044, hurt:.14, click:.045, loot:.075, kill:.10 };

export class Sound {
  constructor() {
    this.last = new Map();
  }

  unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const ctx = new Audio({latencyHint:'interactive'});
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -14;
        limiter.ratio.value = 6;
        limiter.knee.value = 8;
        limiter.attack.value = .003;
        limiter.release.value = .14;
        limiter.connect(ctx.destination);
        const noise = ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
        const data = noise.getChannelData(0);
        for(let i=0;i<data.length;i++) data[i] = Math.random()*2-1;
        this.last.clear();
        this.ctx = ctx;
        this.out = limiter;
        this.noise = noise;
      }
      if (this.ctx.state !== 'running') this.ctx.resume()?.catch(()=>{});
    } catch {
      // A webview may expose the interface while blocking audio output.
    }
  }

  play(id,weaponId=0) {
    const ctx = this.ctx;
    if (!ctx || ctx.state === 'closed') return;
    const now = ctx.currentTime;
    if (now-(this.last.get(id) ?? -1) < (spacing[id] ?? .10)) return;
    this.last.set(id,now);

    const voice = (type,from,to,len,vol,delay=0,attack=.003) => {
      const t = now+delay, end = t+len, noisy = type==='noise';
      const node = noisy ? ctx.createBufferSource() : ctx.createOscillator();
      const amp = ctx.createGain();
      let pitch;
      if (noisy) {
        node.buffer = this.noise;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = .72;
        pitch = filter.frequency;
        node.connect(filter);
        filter.connect(amp);
      } else {
        node.type = type;
        pitch = node.frequency;
        node.connect(amp);
      }
      pitch.setValueAtTime(from,t);
      pitch.exponentialRampToValueAtTime(to,end);
      amp.gain.setValueAtTime(0,t);
      amp.gain.linearRampToValueAtTime(vol,t+attack);
      amp.gain.exponentialRampToValueAtTime(.0001,end);
      amp.connect(this.out);
      if (noisy) node.start(t,Math.random()*(1-len));
      else node.start(t);
      node.stop(end+.006);
    };
    const pop = (...args)=>voice('sine',...args);
    const buzz = (...args)=>voice('triangle',...args);
    const hiss = (...args)=>voice('noise',...args);
    const latch = (t,v=1) => {
      hiss(5700,650,.082,.14*v,t);
      buzz(940,310,.045,.081*v,t+.007);
    };
    const variance = .94+Math.random()*.12;
    switch(id) {
      case 'click':
        pop(610,940,.067,.092);
        hiss(3900,1600,.032,.055);
        break;
      case 'hero':
        hiss(310,4100,.25,.12,0,.052);
        pop(270,650,.159,.121,.038);
        latch(.108,.68);
        break;
      case 'start':
        hiss(350,3500,.41,.19,0,.136);
        latch(.19);
        pop(208,45,.38,.31,.208);
        buzz(375,1040,.27,.083,.215);
        break;
      case 'fire': {
        const shotgun = weaponId===1, rifle = weaponId===2;
        const length = shotgun?.38:rifle?.237:.15;
        const pitch = (shotgun?137:rifle?186:236)*variance;
        pop(pitch,shotgun?32:59,length,shotgun?.38:.245);
        buzz(pitch*2.5,pitch*.63,.084,.10);
        hiss(rifle?4850:3500,395,length*.73,shotgun?.53:.29);
        if(shotgun) {
          hiss(1680,194,.46,.385,.019);
          latch(.228,.83);
          latch(.319,.79);
        } else if(rifle) {
          hiss(2190,786,.165,.14,.044);
        }
        break;
      }
      case 'enemy':
        buzz(430*variance,96,.124,.089);
        hiss(2110,281,.13,.137);
        break;
      case 'power':
        hiss(340,3400,.51,.18,0,.045);
        pop(115,560,.3,.24);
        buzz(380,1560,.39,.064,.077);
        break;
      case 'roll':
        hiss(280,2450,.293,.19,0,.051);
        hiss(1890,290,.25,.16,.131,.032);
        pop(112,53,.111,.088,.219);
        break;
      case 'heal':
        hiss(340,2850,.39,.083,0,.084);
        pop(440,1250,.37,.111,.016,.023);
        pop(710,1440,.26,.071,.152);
        break;
      case 'reload':
        latch(0);
        hiss(980,3080,.153,.11,.055);
        buzz(405,183,.09,.093,.106);
        break;
      case 'loaded':
        hiss(390,2830,.11,.137);
        latch(.068);
        pop(252,120,.098,.136,.072);
        break;
      case 'search':
        for (let i=0;i<4;i++) hiss(2140*variance,610,.195,.12,i*.106,.028);
        latch(.18,.61);
        break;
      case 'loot':
        pop(720,1510,.148,.112);
        pop(1880,2090,.173,.059,.056);
        latch(.013,.46);
        break;
      case 'hurt':
        pop(157,36,.322,.329);
        buzz(260,63,.156,.111);
        hiss(1900,107,.21,.249);
        break;
      case 'hit':
        hiss(2500,570,.07,.19);
        pop(848*variance,282,.087,.109);
        break;
      case 'kill':
        hiss(1950,320,.211,.24);
        pop(337,53,.241,.181);
        pop(710,1760,.171,.104,.039);
        break;
      case 'win':
        hiss(380,4150,.52,.15,0,.18);
        pop(310,1340,.445,.157,.047,.048);
        pop(1660,1720,.73,.093,.263);
        pop(2480,2290,.47,.042,.29);
        break;
      case 'lose':
        hiss(1450,105,.66,.146);
        buzz(263,50,.6,.129,0,.026);
        pop(121,36,.574,.21,.04,.039);
        break;
      case 'buy':
        latch(0);
        pop(1240,980,.164,.075,.011);
        pop(1680,1715,.29,.093,.092);
        break;
    }
  }
}
