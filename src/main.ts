import './style.css';
import { applyColors } from './colors';
import { Achievements, type AchievementId } from './achievements';
import { createAchievementIcon } from './achievement-icons';
import { AudioController } from './audio';
import { ChessGame, type BotDifficulty } from './chess';
import { Dialogs, localizeMessage, type MessageRef } from './dialogs';
import { DIALOGUE_POOL, OPENING_DIALOGUES } from './dialogs';
import { getLanguage, t, toggleLanguage, type TextKey } from './i18n';
import { MESSAGE_GROUPS, MessageBook, type MessageGroup } from './message-book';
import { beginSitting, getScale, isEnteringGame, measure, paint, setDragVisual, setDropOrigin, setHover } from './scene';
import { GameStats } from './stats';

const audio=new AudioController(),chess=new ChessGame(),dialogs=new Dialogs(()=>audio.speech()),achievements=new Achievements(),messageBook=new MessageBook(),stats=new GameStats();
applyColors();
const box=document.getElementById('caja') as HTMLButtonElement;
const canvas=document.getElementById('c') as HTMLCanvasElement;
const endActions=document.getElementById('fin-partida') as HTMLElement;
const gameHud=document.getElementById('game-hud') as HTMLDivElement;
const hudStatusText=document.getElementById('hud-status-text') as HTMLSpanElement;
const hudMaterial=document.getElementById('hud-material') as HTMLSpanElement;
const resignButton=document.getElementById('resign-button') as HTMLButtonElement;
const emailLink=document.getElementById('escribeme') as HTMLAnchorElement;
const audioButton=document.getElementById('audio-toggle') as HTMLButtonElement;
const menuToggle=document.getElementById('menu-toggle') as HTMLButtonElement;
const menuPanel=document.getElementById('menu-panel') as HTMLElement;
const difficultyLabel=document.getElementById('difficulty-label') as HTMLSpanElement;
const difficultyButtons=[...document.querySelectorAll<HTMLButtonElement>('#difficulty-row button[data-difficulty]')];
const projectsButton=document.getElementById('projects-button') as HTMLButtonElement;
const bubble=document.getElementById('globo') as HTMLDivElement;
const historyPanel=document.getElementById('message-history') as HTMLElement;
const historyTitle=document.getElementById('history-title') as HTMLHeadingElement;
const historyList=document.getElementById('message-history-list') as HTMLDivElement;
const historyClose=document.getElementById('history-close') as HTMLButtonElement;
const achievementsButton=document.getElementById('achievements-button') as HTMLButtonElement;
const messageBookButton=document.getElementById('message-book-button') as HTMLButtonElement;
const menuDetail=document.getElementById('menu-detail') as HTMLElement;
const menuDetailTitle=document.getElementById('menu-detail-title') as HTMLHeadingElement;
const menuDetailContent=document.getElementById('menu-detail-content') as HTMLDivElement;
const menuDetailClose=document.getElementById('menu-detail-close') as HTMLButtonElement;
const bookMessageBackdrop=document.getElementById('book-message-backdrop') as HTMLButtonElement;
const bookMessageDialog=document.getElementById('book-message-dialog') as HTMLElement;
const bookMessageTitle=document.getElementById('book-message-title') as HTMLHeadingElement;
const bookMessageText=document.getElementById('book-message-text') as HTMLParagraphElement;
const bookMessageClose=document.getElementById('book-message-close') as HTMLButtonElement;
const achievementToast=document.getElementById('achievement-toast') as HTMLElement;
const gameSummary=document.getElementById('game-summary') as HTMLElement;
const gameSummaryTitle=document.getElementById('game-summary-title') as HTMLHeadingElement;
const gameSummaryContent=document.getElementById('game-summary-content') as HTMLDivElement;
const gameSummaryClose=document.getElementById('game-summary-close') as HTMLButtonElement;
const summaryAnotherGame=document.getElementById('summary-another-game') as HTMLButtonElement;
const summaryContact=document.getElementById('summary-contact') as HTMLButtonElement;
const summaryButton=document.getElementById('ver-resumen') as HTMLButtonElement;
const languageButton=document.getElementById('language-toggle') as HTMLButtonElement;
const languageIcon=document.getElementById('language-icon') as HTMLImageElement;
const contactLink=document.getElementById('contact-link') as HTMLAnchorElement;
const hireLink=document.getElementById('hire-link') as HTMLAnchorElement;
const githubLink=document.getElementById('github-link') as HTMLAnchorElement;
const cvLink=document.getElementById('cv-link') as HTMLAnchorElement;
const SECRET_ACHIEVEMENTS=new Set<AchievementId>(['easterEggKidMate','easterEggQuickMate','easterEggKonami','easterEggPoke']);
const PIECE_GLYPHS:Record<string,string>={q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
let openDetailKey:'achievements'|'messageBook'|'projects'|null=null;
let lastBookBubble:HTMLButtonElement|null=null;
let resignArmed=false;
let resignTimer=0;
let lastGameRecorded=false;
const EMAIL='franciscolilros@gmail.com';
const LINKEDIN_URL='https://www.linkedin.com/in/franciscolillo/';
const GITHUB_URL='https://github.com/franciscolilros';
const CV_URL='/Curriculum%20Vitae.pdf';
const achievementTitles:Record<AchievementId,TextKey>={
  win:'achievementWin',loss:'achievementLoss',draw:'achievementDraw',messages:'achievementMessages',
  messages20:'achievementMessages20',messages40:'achievementMessages40',
  groupEssentials:'achievementGroupEssentials',groupImportant:'achievementGroupImportant',groupMedium:'achievementGroupMedium',groupSecondary:'achievementGroupSecondary',groupEasterEgg:'achievementGroupEasterEgg',
  easterEggKidMate:'achievementEasterEggKidMate',easterEggQuickMate:'achievementEasterEggQuickMate',easterEggKonami:'achievementEasterEggKonami',easterEggPoke:'achievementEasterEggPoke',
};
function playUIClick(){audio.activate();audio.uiClick();}
emailLink.href=contactLink.href=`mailto:${EMAIL}`;
hireLink.href=LINKEDIN_URL;
githubLink.href=GITHUB_URL;
cvLink.href=CV_URL;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
chess.animationDuration=reducedMotion?0:250;

function syncDifficultyButtons(){
  const labels:Record<BotDifficulty,TextKey>={relax:'difficultyRelax',club:'difficultyClub',serious:'difficultySerious'};
  difficultyLabel.textContent=t('difficultyLabel');
  for(const btn of difficultyButtons){
    const level=btn.dataset.difficulty as BotDifficulty;
    btn.textContent=t(labels[level]);
    btn.setAttribute('aria-pressed',String(chess.difficulty===level));
  }
}

function updateHud(){
  const show=chess.playing&&!chess.finished;
  gameHud.hidden=!show;
  if(!show)return;
  const thinking=chess.thinking;
  gameHud.classList.toggle('thinking',thinking);
  if(thinking)hudStatusText.textContent=chess.engineReady?t('botThinking'):t('engineLoading');
  else hudStatusText.textContent=t('yourTurn');
  const material=chess.getMaterialState();
  const whiteCap=material.capturedByWhite.slice(0,8).map(p=>PIECE_GLYPHS[p]??p).join('');
  if(material.diff!==0||whiteCap){
    hudMaterial.hidden=false;
    const diffText=material.diff>0?`+${material.diff}`:material.diff<0?`${material.diff}`:'';
    hudMaterial.textContent=[whiteCap,diffText].filter(Boolean).join(' ');
  }else{
    hudMaterial.hidden=true;
    hudMaterial.textContent='';
  }
  resignButton.textContent=resignArmed?t('resignConfirm'):t('resign');
  resignButton.classList.toggle('confirm',resignArmed);
}

function resetResignConfirm(){
  resignArmed=false;
  window.clearTimeout(resignTimer);
  updateHud();
}

function refreshLanguage(){
  document.documentElement.lang=getLanguage();
  box.setAttribute('aria-label',t('sit'));
  canvas.setAttribute('aria-label',t('canvas'));
  menuPanel.setAttribute('aria-label',t('mainMenu'));
  bubble.title=t('openHistory');
  historyTitle.textContent=t('historyTitle');historyClose.textContent='×';historyClose.setAttribute('aria-label',t('close'));historyClose.title=t('close');
  achievementsButton.setAttribute('aria-label',t('achievements'));achievementsButton.title=t('achievements');
  messageBookButton.setAttribute('aria-label',t('messageBook'));messageBookButton.title=t('messageBook');
  menuDetailClose.textContent='×';menuDetailClose.setAttribute('aria-label',t('close'));menuDetailClose.title=t('close');
  bookMessageClose.textContent='×';bookMessageClose.setAttribute('aria-label',t('close'));bookMessageClose.title=t('close');
  if(openDetailKey){updateMenuDetailTitle();renderMenuDetail();}
  endActions.setAttribute('aria-label',t('endMenu'));
  menuToggle.setAttribute('aria-label',menuPanel.hidden?t('menuOpen'):t('menuClose'));
  const audioLabel=audio.isMuted?t('enableAudio'):t('muteAudio');
  audioButton.setAttribute('aria-label',audioLabel);audioButton.title=audioLabel;
  syncDifficultyButtons();
  projectsButton.textContent=t('projects');
  contactLink.textContent=t('contact');hireLink.textContent=t('hire');githubLink.textContent=t('github');
  cvLink.textContent=t('notIntoChess');cvLink.setAttribute('aria-label',`${t('notIntoChess')} — ${t('notIntoChessTitle')}`);cvLink.title=t('notIntoChessTitle');
  languageIcon.src=`/flags/${t('language')}.svg`;languageButton.setAttribute('aria-label',t('switchLanguage'));languageButton.title=t('switchLanguage');
  (document.getElementById('otra-partida') as HTMLButtonElement).textContent=t('anotherGame');
  summaryButton.textContent=t('viewSummary');
  summaryAnotherGame.textContent=t('anotherGame');
  summaryContact.textContent=t('contactEnd');
  gameSummaryTitle.textContent=t('summaryTitle');
  gameSummaryClose.textContent='×';gameSummaryClose.setAttribute('aria-label',t('close'));gameSummaryClose.title=t('close');
  if(!gameSummary.hidden)renderGameSummary();
  emailLink.textContent=t('contactEnd');
  updateHud();
}
refreshLanguage();

function renderHistory(messages:readonly MessageRef[]){
  const fragment=document.createDocumentFragment();
  for(const message of messages){const entry=document.createElement('p');entry.className='history-message';entry.textContent=localizeMessage(message);fragment.append(entry);}
  historyList.replaceChildren(fragment);historyList.scrollTop=historyList.scrollHeight;
}
dialogs.onHistoryChange=messages=>{
  renderHistory(messages);
  const changed=messageBook.record(messages);
  const groupAchievements:Record<MessageGroup,AchievementId>={essentials:'groupEssentials',important:'groupImportant',medium:'groupMedium',secondary:'groupSecondary',easterEgg:'groupEasterEgg'};
  for(const group of Object.keys(MESSAGE_GROUPS) as MessageGroup[])if(messageBook.groupComplete(group))unlockAchievement(groupAchievements[group]);
  if(messageBook.count>=20)unlockAchievement('messages20');
  if(messageBook.count>=40)unlockAchievement('messages40');
  if(messageBook.complete)unlockAchievement('messages');
  if(changed&&openDetailKey==='messageBook')renderMenuDetail();
};
function setHistoryOpen(open:boolean,restoreFocus=true){if(historyPanel.hidden===!open)return;playUIClick();historyPanel.hidden=!open;bubble.setAttribute('aria-expanded',String(open));document.body.classList.toggle('history-open',open);if(open){historyList.scrollTop=historyList.scrollHeight;historyClose.focus();}else if(restoreFocus)bubble.focus();}
function updateMenuDetailTitle(){
  if(!openDetailKey)return;
  const label=document.createElement('span');label.textContent=t(openDetailKey);
  if(openDetailKey==='projects'){menuDetailTitle.replaceChildren(label);return;}
  const progress=document.createElement('span');progress.className='panel-progress';
  progress.textContent=openDetailKey==='achievements'?`${achievements.count}/${achievements.total}`:`${messageBook.count}/${messageBook.total}`;
  menuDetailTitle.replaceChildren(label,progress);
}
function openMenuDetail(key:'achievements'|'messageBook'|'projects'){
  playUIClick();openDetailKey=key;closeMenu(false);updateMenuDetailTitle();renderMenuDetail();menuDetail.hidden=false;menuDetailClose.focus();
}
function renderMenuDetail(){
  updateMenuDetailTitle();
  menuDetailContent.replaceChildren();
  menuDetailContent.classList.toggle('achievements-content',openDetailKey==='achievements');
  menuDetailContent.classList.toggle('message-book-content',openDetailKey==='messageBook');
  menuDetailContent.classList.toggle('projects-content',openDetailKey==='projects');
  menuDetail.classList.toggle('book-open',openDetailKey==='messageBook');
  menuDetail.classList.toggle('achievements-open',openDetailKey==='achievements');
  menuDetail.classList.toggle('projects-open',openDetailKey==='projects');
  if(openDetailKey==='projects'){
    const cards:{title:TextKey;desc:TextKey;href?:string;linkLabel?:TextKey}[]=[
      {title:'projectChessTitle',desc:'projectChessDesc'},
      {title:'projectCpTitle',desc:'projectCpDesc',href:GITHUB_URL,linkLabel:'projectOpenGithub'},
      {title:'projectJaneTitle',desc:'projectJaneDesc',href:GITHUB_URL,linkLabel:'projectOpenGithub'},
      {title:'projectProfileTitle',desc:'projectProfileDesc',href:CV_URL,linkLabel:'projectOpenCv'},
    ];
    const fragment=document.createDocumentFragment();
    for(const item of cards){
      const card=document.createElement('article');card.className='project-card';
      const title=document.createElement('h3');title.textContent=t(item.title);
      const desc=document.createElement('p');desc.textContent=t(item.desc);
      card.append(title,desc);
      if(item.href&&item.linkLabel){
        const link=document.createElement('a');link.href=item.href;link.target='_blank';link.rel='noopener noreferrer';link.textContent=t(item.linkLabel);
        card.append(link);
      }
      fragment.append(card);
    }
    menuDetailContent.append(fragment);return;
  }
  if(openDetailKey==='achievements'){
    const fragment=document.createDocumentFragment();
    const s=stats.snapshot;
    const strip=document.createElement('div');strip.className='stats-strip';
    const statItems:[TextKey,string][]=[
      ['statsGames',String(s.games)],
      ['statsRecord',`${s.wins}/${s.draws}/${s.losses}`],
      ['statsStreak',String(s.bestStreak)],
    ];
    for(const[labelKey,value]of statItems){
      const boxItem=document.createElement('div');boxItem.className='stat-item';
      const l=document.createElement('span');l.className='stat-label';l.textContent=t(labelKey);
      const v=document.createElement('span');v.className='stat-value';v.textContent=value;
      boxItem.append(l,v);strip.append(boxItem);
    }
    fragment.append(strip);
    const items:[AchievementId,TextKey,TextKey][]=[
      ['win','achievementWin','achievementWinDesc'],['loss','achievementLoss','achievementLossDesc'],['draw','achievementDraw','achievementDrawDesc'],
      ['groupEssentials','achievementGroupEssentials','achievementGroupEssentialsDesc'],['groupImportant','achievementGroupImportant','achievementGroupImportantDesc'],['groupMedium','achievementGroupMedium','achievementGroupMediumDesc'],['groupSecondary','achievementGroupSecondary','achievementGroupSecondaryDesc'],['groupEasterEgg','achievementGroupEasterEgg','achievementGroupEasterEggDesc'],
      ['messages20','achievementMessages20','achievementMessages20Desc'],['messages40','achievementMessages40','achievementMessages40Desc'],['messages','achievementMessages','achievementMessagesDesc'],
      ['easterEggKidMate','achievementEasterEggKidMate','achievementEasterEggKidMateDesc'],
      ['easterEggQuickMate','achievementEasterEggQuickMate','achievementEasterEggQuickMateDesc'],
      ['easterEggKonami','achievementEasterEggKonami','achievementEasterEggKonamiDesc'],
      ['easterEggPoke','achievementEasterEggPoke','achievementEasterEggPokeDesc'],
    ];
    for(const[id,title,description]of items){
      const unlocked=achievements.has(id),hiddenSecret=!unlocked&&SECRET_ACHIEVEMENTS.has(id);
      const card=document.createElement('article');card.className=`achievement-card${unlocked?' unlocked':''}${hiddenSecret?' secret-locked':''}`;
      const name=document.createElement('h3');name.className='achievement-name';name.textContent=t(title);
      if(hiddenSecret){
        const placeholder=document.createElement('div');placeholder.className='achievement-icon secret-icon';placeholder.setAttribute('aria-hidden','true');placeholder.textContent='?';
        const status=document.createElement('span');status.className='achievement-status';status.textContent=t('achievementLocked');
        card.append(placeholder,name,status);
      }else{
        const icon=createAchievementIcon(id);
        const detail=document.createElement('p');detail.className='achievement-description';detail.textContent=t(description);
        const status=document.createElement('span');status.className='achievement-status';status.textContent=t(unlocked?'achievementUnlocked':'achievementLocked');
        card.append(icon,name,detail,status);
      }
      fragment.append(card);
    }
    menuDetailContent.append(fragment);return;
  }
  if(openDetailKey!=='messageBook')return;
  const groups:[MessageGroup,'bookEssentials'|'bookImportant'|'bookMedium'|'bookSecondary'|'bookEasterEgg',readonly {id:string;en:string;es:string}[]][]=[
    ['essentials','bookEssentials',OPENING_DIALOGUES],
    ['important','bookImportant',DIALOGUE_POOL.filter(item=>item.tier==='important')],
    ['medium','bookMedium',DIALOGUE_POOL.filter(item=>item.tier==='medium')],
    ['secondary','bookSecondary',DIALOGUE_POOL.filter(item=>item.tier==='secondary')],
    ['easterEgg','bookEasterEgg',DIALOGUE_POOL.filter(item=>item.tier==='easterEgg')],
  ];
  const fragment=document.createDocumentFragment(),language=getLanguage();
  for(const[groupKey,label,items]of groups){
    if(!items.length)continue;
    const section=document.createElement('section');section.className='message-book-section';
    const heading=document.createElement('h3');
    const headingLabel=document.createElement('span');headingLabel.textContent=t(label);
    const headingProgress=document.createElement('span');headingProgress.className='section-progress';headingProgress.textContent=`${messageBook.groupCount(groupKey)}/${items.length}`;
    heading.append(headingLabel,headingProgress);section.append(heading);
    for(const item of items){
      const discovered=messageBook.has(item.id),entry=document.createElement('button');
      entry.className=`message-book-bubble${discovered?' discovered':' undiscovered'}`;
      entry.setAttribute('aria-label',discovered?(language==='es'?item.es:item.en):t('bookUndiscovered'));
      entry.type='button';entry.disabled=!discovered;
      if(discovered){entry.textContent=language==='es'?item.es:item.en;entry.onclick=()=>openBookMessage(entry,language==='es'?item.es:item.en);}
      section.append(entry);
    }
    fragment.append(section);
  }
  menuDetailContent.append(fragment);
}
const achievementQueue:string[]=[];let showingAchievement=false;
function notifyAchievement(id:AchievementId){
  const title=t(achievementTitles[id]);
  achievementQueue.push(`${t('achievementNotice')}: ${title}`);if(showingAchievement)return;showNextAchievement();
}
function showNextAchievement(){
  const message=achievementQueue.shift();if(!message){showingAchievement=false;return;}
  showingAchievement=true;achievementToast.textContent=message;achievementToast.hidden=false;
  window.setTimeout(()=>{achievementToast.hidden=true;showNextAchievement();},2800);
}
function unlockAchievement(id:AchievementId){if(achievements.unlock(id)){audio.activate();audio.achievement();notifyAchievement(id);if(openDetailKey==='achievements')renderMenuDetail();}}
function formatMoves(history:string[]){
  const pairs:string[]=[];
  for(let i=0;i<history.length;i+=2)pairs.push(`${Math.floor(i/2)+1}. ${history[i]}${history[i+1]?` ${history[i+1]}`:''}`);
  return pairs.join(' ');
}
function renderGameSummary(override?:ReturnType<typeof chess.getSummary>){
  const summary=override??chess.getSummary();
  gameSummaryContent.replaceChildren();
  if(!summary)return;
  const resultMap={win:'summaryResultWin',loss:'summaryResultLoss',draw:'summaryResultDraw'} as const;
  const meta=document.createElement('div');meta.className='summary-meta';
  const resultBadge=document.createElement('span');resultBadge.className=`summary-result summary-result-${summary.result}`;resultBadge.textContent=t(resultMap[summary.result]);
  const movesBadge=document.createElement('span');movesBadge.className='summary-moves-count';movesBadge.textContent=`${summary.totalMoves} ${t('summaryMoves')}`;
  const copyButton=document.createElement('button');copyButton.type='button';copyButton.className='summary-copy-button';copyButton.textContent=t('summaryCopyMoves');
  copyButton.onclick=async()=>{
    playUIClick();
    const text=formatMoves(summary.history);
    try{await navigator.clipboard.writeText(text);}catch{
      const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.opacity='0';
      document.body.append(area);area.select();document.execCommand('copy');area.remove();
    }
    copyButton.textContent=t('summaryCopied');
    window.setTimeout(()=>{if(copyButton.isConnected)copyButton.textContent=t('summaryCopyMoves');},2000);
  };
  const metaRight=document.createElement('div');metaRight.className='summary-meta-right';
  metaRight.append(movesBadge,copyButton);
  meta.append(resultBadge,metaRight);
  gameSummaryContent.append(meta);
}
function recordFinishedGame(){
  if(lastGameRecorded)return;
  const summary=chess.getSummary();
  if(!summary)return;
  lastGameRecorded=true;
  stats.record(summary.result,summary.totalMoves);
  if(openDetailKey==='achievements')renderMenuDetail();
}
let summaryTimer=0;
let easterEggFinished=false;
function openGameSummary(withSound=true,override?:ReturnType<typeof chess.getSummary>){if(withSound)playUIClick();renderGameSummary(override);gameSummary.hidden=false;if(withSound)gameSummaryClose.focus();}
function closeGameSummary(restoreFocus=true){if(gameSummary.hidden)return;playUIClick();gameSummary.hidden=true;if(restoreFocus)summaryButton.focus();}
function openBookMessage(trigger:HTMLButtonElement,text:string){
  playUIClick();lastBookBubble=trigger;bookMessageTitle.textContent=t('messageBook');bookMessageText.textContent=text;
  bookMessageDialog.hidden=false;bookMessageBackdrop.hidden=false;bookMessageClose.focus();
}
function closeBookMessage(restoreFocus=true){
  if(bookMessageDialog.hidden)return;
  playUIClick();bookMessageDialog.hidden=true;bookMessageBackdrop.hidden=true;
  if(restoreFocus){if(lastBookBubble?.isConnected)lastBookBubble.focus();else messageBookButton.focus();}
}
function closeMenuDetail(restoreFocus=true){if(menuDetail.hidden)return;playUIClick();menuDetail.hidden=true;openDetailKey=null;if(restoreFocus)menuToggle.focus();}
let boardSoundHandled=false;
chess.onEngineReady=()=>updateHud();
chess.onSelect=()=>{audio.select();boardSoundHandled=true;};
chess.onMove=move=>{
  boardSoundHandled=true;
  if(move.captured)audio.capture();else audio.move();if(chess.game?.in_check())audio.check();
  updateHud();
  if(chess.finished){
    audio.finish();
    const id:AchievementId=chess.game.in_checkmate()?(move.color==='w'?'win':'loss'):'draw';
    unlockAchievement(id);
    recordFinishedGame();
    window.clearTimeout(summaryTimer);
    summaryTimer=window.setTimeout(()=>{if(chess.finished&&!easterEggFinished)openGameSummary(false);},50);
  }
};
chess.onEasterEgg=()=>{easterEggFinished=true;unlockAchievement('easterEggKidMate');window.clearTimeout(summaryTimer);summaryTimer=window.setTimeout(()=>{if(chess.finished)openGameSummary(false);},5200);};
chess.onQuickMate=()=>{unlockAchievement('easterEggQuickMate');};
chess.onResign=()=>{
  resetResignConfirm();
  audio.finish();
  unlockAchievement('loss');
  recordFinishedGame();
  endActions.hidden=false;
  window.clearTimeout(summaryTimer);
  summaryTimer=window.setTimeout(()=>{if(chess.finished)openGameSummary(false);},50);
};
function sit(){audio.activate();audio.sit();window.clearTimeout(summaryTimer);easterEggFinished=false;lastGameRecorded=false;resetResignConfirm();gameSummary.hidden=true;box.hidden=true;endActions.hidden=true;const enter=()=>{const intro=chess.start(performance.now());measure(chess);dialogs.say(intro);updateHud();};if(chess.playing)enter();else beginSitting(enter);}
function loop(time:number){requestAnimationFrame(loop);paint(time,chess,dialogs);if(chess.finished&&endActions.hidden){endActions.hidden=false;gameHud.hidden=true;}}
box.onpointerenter=box.onfocus=()=>setHover(true);box.onpointerleave=box.onblur=()=>setHover(false);box.onclick=()=>sit();
let dragCandidate:{pointerId:number;from:string;piece:any;down:PointerEvent;startX:number;startY:number;active:boolean;offsetX?:number;offsetY?:number}|null=null,suppressBoardClick=false;
const squareAt=(clientX:number,clientY:number,now:number)=>{const{k,cx,top}=getScale(),i=Math.floor(clientX/k)-(cx-48),j=Math.floor(clientY/k)-(top+Math.round(Math.sin(now/800)*2)+42);return i<0||j<0||i>=96||j>=96?null:'abcdefgh'[i/12|0]+(8-(j/12|0));};
const boardSay=(message:MessageRef)=>dialogs.say(message);
let pokeCount=0,pokeResetTimer=0;
function handleTitlePoke(){
  if(chess.playing)return;
  pokeCount++;
  window.clearTimeout(pokeResetTimer);
  pokeResetTimer=window.setTimeout(()=>{pokeCount=0;},4000);
  if(pokeCount===5){
    pokeCount=0;
    unlockAchievement('easterEggPoke');
    dialogs.say({kind:'dialogue',id:'easter_egg_poke'});
  }
}
function boardInteraction(event:MouseEvent,now:number,say:(message:MessageRef)=>void=boardSay){
  audio.activate();boardSoundHandled=false;
  if(!chess.playing){handleTitlePoke();return;}
  if(isEnteringGame(now,chess)){audio.uiClick();return;}
  chess.click(event,getScale().k,getScale().cx,getScale().top,now,say);
  updateHud();
  if(!boardSoundHandled)audio.uiClick();
  boardSoundHandled=false;
}
canvas.addEventListener('pointerdown',event=>{
  audio.activate();
  if(isEnteringGame(performance.now(),chess)||!chess.game||chess.game.turn()!=='w'||chess.finished)return;
  const square=squareAt(event.clientX,event.clientY,performance.now()),piece=square?chess.game.get(square):null;
  if(piece?.color==='w')dragCandidate={pointerId:event.pointerId,from:square!,piece,down:event,startX:event.clientX,startY:event.clientY,active:false};
});
canvas.addEventListener('pointermove',event=>{
  const candidate=dragCandidate;if(!candidate||candidate.pointerId!==event.pointerId)return;
  const samples=event.getCoalescedEvents?.(),point=samples?.[samples.length-1]??event,now=performance.now(),{k}=getScale();
  const dragThreshold=event.pointerType==='touch'?7:2;
  if(!candidate.active&&Math.hypot(point.clientX-candidate.startX,point.clientY-candidate.startY)>=dragThreshold){
    boardInteraction(candidate.down,now,boardSay);
    if(chess.selected!==candidate.from){dragCandidate=null;return;}
    candidate.active=true;suppressBoardClick=true;candidate.offsetX=5;candidate.offsetY=5;canvas.style.cursor='grabbing';canvas.setPointerCapture(event.pointerId);
  }
  if(candidate.active){setDragVisual({from:candidate.from,piece:candidate.piece.type,color:candidate.piece.color,x:point.clientX/k,y:point.clientY/k,offsetX:candidate.offsetX!,offsetY:candidate.offsetY!,started:now});event.preventDefault();}
});
canvas.addEventListener('pointerup',event=>{
  const candidate=dragCandidate;if(!candidate||candidate.pointerId!==event.pointerId)return;
  dragCandidate=null;canvas.style.cursor='';if(!candidate.active)return;
  const now=performance.now(),target=squareAt(event.clientX,event.clientY,now),valid=!!target&&chess.destinations.includes(target),{k}=getScale();
  if(valid){const previous=chess.lastMove;boardInteraction(event,now,boardSay);if(chess.lastMove!==previous)setDropOrigin(event.clientX/k-candidate.offsetX!,event.clientY/k-candidate.offsetY!);setDragVisual(null);}
  else setDragVisual({from:candidate.from,piece:candidate.piece.type,color:candidate.piece.color,x:event.clientX/k,y:event.clientY/k,offsetX:candidate.offsetX!,offsetY:candidate.offsetY!,started:now,releasedAt:now});
  suppressBoardClick=true;window.setTimeout(()=>{suppressBoardClick=false;},0);
  if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
});
canvas.addEventListener('pointercancel',event=>{const candidate=dragCandidate;if(!candidate||candidate.pointerId!==event.pointerId)return;dragCandidate=null;canvas.style.cursor='';if(candidate.active){const{k}=getScale(),now=performance.now();setDragVisual({from:candidate.from,piece:candidate.piece.type,color:candidate.piece.color,x:event.clientX/k,y:event.clientY/k,offsetX:candidate.offsetX!,offsetY:candidate.offsetY!,started:now,releasedAt:now});suppressBoardClick=true;}});
canvas.onclick=event=>{if(suppressBoardClick){suppressBoardClick=false;return;}boardInteraction(event,performance.now(),message=>dialogs.say(message));};
resignButton.onclick=()=>{
  playUIClick();
  if(!resignArmed){
    resignArmed=true;
    updateHud();
    window.clearTimeout(resignTimer);
    resignTimer=window.setTimeout(()=>{resignArmed=false;updateHud();},3000);
    return;
  }
  chess.resign(boardSay);
};
for(const btn of difficultyButtons){
  btn.onclick=()=>{
    playUIClick();
    chess.setDifficulty(btn.dataset.difficulty as BotDifficulty);
    syncDifficultyButtons();
  };
}
(document.getElementById('otra-partida') as HTMLButtonElement).onclick=()=>sit();
summaryButton.onclick=()=>openGameSummary();
summaryAnotherGame.onclick=()=>sit();
summaryContact.onclick=(event)=>{event.stopPropagation();playUIClick();gameSummary.hidden=true;if(chess.finished)endActions.hidden=false;menuPanel.hidden=false;menuToggle.setAttribute('aria-expanded','true');refreshLanguage();};
gameSummaryClose.onclick=()=>closeGameSummary();
const closeMenu=(withSound=true)=>{if(menuPanel.hidden)return;if(withSound)playUIClick();menuPanel.hidden=true;menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label',t('menuOpen'));};
menuToggle.onclick=()=>{playUIClick();const open=menuPanel.hidden;menuPanel.hidden=!open;menuToggle.setAttribute('aria-expanded',String(open));refreshLanguage();};
audioButton.onclick=()=>{audio.activate();const muted=audio.toggleMuted();if(!muted)audio.uiClick();audioButton.setAttribute('aria-pressed',String(muted));refreshLanguage();};
languageButton.onclick=()=>{playUIClick();toggleLanguage();refreshLanguage();dialogs.refreshLanguage();dialogs.say({kind:'ui',key:'languageChanged'},false);};
for(const link of[contactLink,hireLink,githubLink,cvLink])link.onclick=()=>{playUIClick();closeMenu(false);};
projectsButton.onclick=()=>openMenuDetail('projects');
emailLink.onclick=()=>playUIClick();
bubble.onclick=()=>setHistoryOpen(historyPanel.hidden);
bubble.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();setHistoryOpen(historyPanel.hidden);}};
historyClose.onclick=()=>setHistoryOpen(false);
achievementsButton.onclick=()=>openMenuDetail('achievements');
messageBookButton.onclick=()=>openMenuDetail('messageBook');
menuDetailClose.onclick=()=>closeMenuDetail();
bookMessageClose.onclick=()=>closeBookMessage();bookMessageBackdrop.onclick=()=>closeBookMessage();

const KONAMI=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let konamiIndex=0;
document.addEventListener('keydown',event=>{
  const key=event.key.length===1?event.key.toLowerCase():event.key;
  if(key===KONAMI[konamiIndex]){
    konamiIndex++;
    if(konamiIndex===KONAMI.length){
      konamiIndex=0;
      unlockAchievement('easterEggKonami');
      dialogs.say({kind:'dialogue',id:'easter_egg_konami'});
    }
  }else{
    konamiIndex=key===KONAMI[0]?1:0;
  }
  if(event.key!=='Escape')return;
  if(!bookMessageDialog.hidden){event.preventDefault();closeBookMessage(false);}
  else if(!gameSummary.hidden){event.preventDefault();closeGameSummary(false);}
  else if(!menuDetail.hidden){event.preventDefault();closeMenuDetail(false);}
  else if(!historyPanel.hidden){event.preventDefault();setHistoryOpen(false,false);}
  else if(!menuPanel.hidden){event.preventDefault();closeMenu();refreshLanguage();}
  else return;
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
});
document.addEventListener('click',event=>{if(!menuPanel.contains(event.target as Node)&&event.target!==menuToggle&&!menuToggle.contains(event.target as Node))closeMenu();});
document.addEventListener('pointerover',event=>{
  if(event.pointerType==='touch'||!(event.target instanceof Element))return;
  const control=event.target.closest('button:not(:disabled),a[href],#globo');
  if(!control||event.relatedTarget instanceof Node&&control.contains(event.relatedTarget))return;
  audio.hover();
});
window.addEventListener('resize',()=>measure(chess));measure(chess);dialogs.startBlink();requestAnimationFrame(loop);dialogs.say({kind:'ui',key:'wantToPlay'});
