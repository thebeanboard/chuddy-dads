// PeerJS handles signaling. Once paired, the two browsers exchange race events directly.
let net=null
const prefix='chuddy-dads-race-v1-',queue=prefix+'quick'
function leave(){
  const old=net
  net=null
  if(old){
    clearTimeout(old.timer)
    clearInterval(old.heartbeat)
    old.peer?.destroy()
  }
}
function screen(title,body){
  mode='lobby'
  players=[]
  ui.replaceChildren()
  return panel(title,body)
}
function back(box){btn(box,'BACK',online,null,'go')}
function online(){
  leave()
  const box=screen('ONLINE RACE','Both players use A S D F or tap.<br>Peer-to-peer play can reveal your IP address to your opponent.')
  btn(box,'CREATE ROOM',()=>connect('host'),null,'green go')
  btn(box,'JOIN ROOM',joinForm,null,'go')
  btn(box,'QUICK MATCH',()=>connect('quick'),null,'go')
  btn(box,'MAIN MENU',home,null,'go')
}
function joinForm(){
  const box=screen('JOIN ROOM','Enter your friend’s six-character code.')
  const input=add(box,'input','code')
  input.placeholder='ABC123'
  input.maxLength=6
  input.ariaLabel='Room code'
  input.autocomplete='off'
  input.spellcheck=false
  input.oninput=()=>input.value=input.value.toUpperCase().replace(/[^A-Z0-9]/g,'')
  function join(){
    if(input.value.length===6)connect('join',input.value)
    else input.focus()
  }
  input.onkeydown=e=>{if(e.key==='Enter')join()}
  btn(box,'JOIN',join,null,'green go')
  back(box)
  input.focus()
}
function fail(message){
  leave()
  back(screen('OFFLINE',message))
}
function connect(kind,code){
  leave()
  if(typeof Peer==='undefined')return fail('The networking library could not load. Open the complete game file.')
  const quick=kind==='quick'||kind==='match'
  const host=kind==='host'||kind==='quick'
  if(kind==='host')code=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('')
  const id=quick?queue:prefix+code
  const s=net={host,round:0}
  back(screen('CONNECTING','Contacting the lobby…'))
  const peer=s.peer=new Peer(host?id:prefix+crypto.randomUUID(),{secure:true})
  const current=fn=>(...args)=>{if(net===s)fn(...args)}
  function timeout(){
    clearTimeout(s.timer)
    s.timer=setTimeout(current(()=>fail('Connection timed out. Check your internet or try another network.')),18000)
  }
  timeout()
  peer.on('error',current(err=>{
    if(err.type==='unavailable-id'&&host)return connect(quick?'match':'host')
    if(s.link?.open)return
    if(err.type==='peer-unavailable'&&quick)return connect('quick')
    fail(err.type==='peer-unavailable'?'Room unavailable. Check the code and make sure the host is waiting.':'Could not connect. Check your network and try again.')
  }))
  peer.on('disconnected',current(()=>{if(!s.link?.open)fail('Lost contact with the lobby. Try again.')}))
  peer.on('open',current(()=>{
    if(!host)return attach(peer.connect(id,{reliable:true,serialization:'json'}))
    clearTimeout(s.timer)
    const box=screen(quick?'QUICK MATCH':'ROOM CODE',quick?'Waiting for another Quick Match player…':'Share this code with your friend.')
    if(!quick){
      const copy=btn(box,code,async()=>{
        try{await navigator.clipboard.writeText(code);box.querySelector('p').textContent='Code copied! Waiting for player…'}catch{box.querySelector('p').textContent='Type this code on the other device.'}
      },null,'green go')
      copy.title='Copy room code'
      add(box,'p','','Tap to copy • Waiting for player…')
    }
    back(box)
  }))
  peer.on('connection',current(link=>{
    if(!host||s.link){link.close();return}
    attach(link)
  }))
  function attach(link){
    s.link=link
    timeout()
    link.on('close',current(()=>fail('Your opponent left the room.')))
    link.on('error',current(()=>fail('Connection lost. Try a new room.')))
    link.on('data',current(msg=>receive(s,msg)))
    link.on('open',current(()=>{
      clearTimeout(s.timer)
      peer.disconnect()
      back(screen('MATCH FOUND','Syncing the countdown…'))
      s.seen=performance.now()
      s.heartbeat=setInterval(current(()=>{
        if(performance.now()-s.seen>20000)return fail('Your opponent disconnected.')
        link.send({type:'alive'})
      }),3000)
      if(host)sync(s)
    }))
  }
}
function sync(s){
  s.ping=performance.now()
  s.link.send({type:'ping'})
}
function begin(s,order,delay){
  s.round++
  s.again=s.theirs=false
  s.finish=0
  race(2,order)
  start=performance.now()+delay
}
function receive(s,msg){
  if(!msg||typeof msg!=='object')return
  s.seen=performance.now()
  const {type,n,round}=msg
  if(type==='ping'&&!s.host)return s.link.send({type:'pong'})
  if(type==='pong'&&s.host&&s.ping){
    const delay=Math.min(1000,(performance.now()-s.ping)/2)
    s.ping=0
    const order=makeOrder()
    s.link.send({type:'start',order,delay:2100-delay})
    return begin(s,order,2100)
  }
  if(type==='start'&&!s.host&&(mode==='lobby'||(mode==='done'&&s.again))&&
    Array.isArray(msg.order)&&msg.order.length===count&&msg.order.every(v=>[0,1,2,3].includes(v))&&
    Number.isFinite(msg.delay)&&msg.delay>=1100&&msg.delay<=2100)return begin(s,msg.order,msg.delay)
  if(round!==s.round)return
  if(type==='again'&&mode==='done'){
    s.theirs=true
    if(!s.again)$('.panel p').textContent+=' • REMATCH REQUESTED'
    else if(s.host)sync(s)
    return
  }
  if(!['race','ready'].includes(mode))return
  const p=players[1]
  if(type==='step'&&n===p.n+1&&n<=count){
    p.action=seq[p.n++]
    p.last=performance.now()
    update(p)
    if(s.host&&n===count)decide(s, msg.elapsed)
  }
  if(type==='result'&&!s.host&&Number.isFinite(msg.seconds)&&typeof msg.hostWon==='boolean')result(s,!msg.hostWon,msg.seconds)
}
// Reliable ordered messages keep the last step ahead of the result.
// Allow a short window for a close finish to arrive from the guest.
function decide(s,guestTime){
  if(!Number.isFinite(guestTime)||guestTime<=0)return
  clearTimeout(s.timer)
  const hostWon=!!s.finish&&s.finish<=guestTime
  const seconds=(hostWon?s.finish:guestTime)/1000
  s.link.send({type:'result',hostWon,seconds,round:s.round})
  result(s,hostWon,seconds)
}
function sendStep(n,elapsed){
  const s=net
  s.link.send({type:'step',round:s.round,n,elapsed})
  if(n===count){
    s.finish=elapsed
    if(s.host)s.timer=setTimeout(()=>{if(net===s)decide(s,Number.MAX_VALUE)},350)
  }
}
function result(s,won,seconds){
  mode='done'
  ui.replaceChildren()
  beep(won?930:250,.3)
  const box=panel(won?'YOU WIN!':'RIVAL WINS!',seconds.toFixed(2)+' SECONDS')
  const again=btn(box,'REMATCH',()=>{
    s.again=true
    again.disabled=true
    again.firstChild.textContent='WAITING…'
    s.link.send({type:'again',round:s.round})
    if(s.theirs&&s.host)sync(s)
  },null,'green go')
  btn(box,'MAIN MENU',home,null,'go')
}
