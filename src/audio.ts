import musicUrl from '../music/The_Seven_Star_Gambit.mp3?url';

type Tone = { frequency:number; end?:number; duration:number; volume:number; type:OscillatorType; delay?:number };

export class AudioController {
  private context:AudioContext|null=null;
  private master:GainNode|null=null;
  private music:HTMLAudioElement|null=null;
  private unlocked=false;
  private muted=false;

  get isMuted(){return this.muted;}

  activate(){
    this.unlocked=true;
    if(!this.context){
      const Context=window.AudioContext;
      this.context=new Context();
      this.master=this.context.createGain();
      this.master.gain.value=this.muted?0:1;
      this.master.connect(this.context.destination);
    }
    if(this.context.state==='suspended')void this.context.resume();
    if(!this.music){this.music=new Audio(musicUrl);this.music.loop=true;this.music.volume=.05;this.music.muted=this.muted;}
    void this.music.play().catch(()=>{});
  }

  toggleMuted(){
    this.muted=!this.muted;
    if(this.music)this.music.muted=this.muted;
    if(this.context&&this.master){const now=this.context.currentTime;this.master.gain.cancelScheduledValues(now);this.master.gain.setTargetAtTime(this.muted?0:1,now,.025);}
    return this.muted;
  }

  select(){this.play([{frequency:760,end:640,duration:.055,volume:.045,type:'triangle'}]);}
  uiClick(){this.play([{frequency:620,end:520,duration:.045,volume:.025,type:'square'}]);}
  hover(){this.play([{frequency:920,end:1080,duration:.04,volume:.012,type:'triangle'}]);}
  move(){this.play([{frequency:410,end:290,duration:.085,volume:.055,type:'square'}]);}
  capture(){this.play([{frequency:280,end:135,duration:.12,volume:.07,type:'sawtooth'}]);}
  check(){this.play([{frequency:560,duration:.075,volume:.055,type:'square'},{frequency:760,duration:.09,volume:.05,type:'square',delay:.09}]);}
  sit(){this.play([{frequency:170,end:95,duration:.22,volume:.07,type:'triangle'},{frequency:90,end:55,duration:.12,volume:.045,type:'sine',delay:.06}]);}
  speech(){this.play([{frequency:980,end:760,duration:.035,volume:.018,type:'sine'}]);}
  finish(){this.play([{frequency:520,duration:.12,volume:.05,type:'triangle'},{frequency:660,duration:.14,volume:.05,type:'triangle',delay:.13},{frequency:780,duration:.24,volume:.055,type:'triangle',delay:.28}]);}
  achievement(){this.play([{frequency:523,duration:.09,volume:.065,type:'triangle'},{frequency:659,duration:.09,volume:.065,type:'triangle',delay:.07},{frequency:784,duration:.11,volume:.07,type:'triangle',delay:.14},{frequency:1047,duration:.28,volume:.08,type:'triangle',delay:.21},{frequency:1319,duration:.22,volume:.035,type:'sine',delay:.23}]);}

  private play(tones:Tone[]){
    const context=this.context,master=this.master;if(!this.unlocked||this.muted||!context||!master)return;
    const base=context.currentTime;
    for(const tone of tones){
      const start=base+(tone.delay??0),oscillator=context.createOscillator(),gain=context.createGain();
      oscillator.type=tone.type;oscillator.frequency.setValueAtTime(tone.frequency,start);
      if(tone.end)oscillator.frequency.exponentialRampToValueAtTime(tone.end,start+tone.duration);
      gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(tone.volume,start+.008);gain.gain.exponentialRampToValueAtTime(.0001,start+tone.duration);
      oscillator.connect(gain);gain.connect(master);oscillator.start(start);oscillator.stop(start+tone.duration+.015);
    }
  }
}
