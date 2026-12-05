/* Browser-local prototype model. Published/saved versions are snapshots, never live joins. */
const CB = (() => {
  const clone = x => structuredClone(x);
  const id = () => crypto.randomUUID();
  const traits = ['Teamwork','Perseverance','Courage','Encouragement','Respect','Responsibility','Humility','Gratitude','Trust','Discipline'];
  const sports = ['Soccer','Basketball','Baseball'];
  const types = {drill:'Drill',practice:'Practice plan',character:'Character lesson',bible:'Bible lesson'};
  const freshBrief = () => ({name:'',sport:'Soccer',age:10,ability:'Beginner',players:12,attendance:10,weeks:8,frequency:1,duration:60,experience:'New volunteer',goals:['passing','dribbling'],traits:['Teamwork','Perseverance'],faith:false,space:'Half field',equipment:'Balls, cones, bibs, small goals'});
  function seed() {
    const skills = [
      ['dribbling','Dribbling','Technical'],['passing','Passing','Technical'],['receiving','Receiving','Technical'],['shooting','Shooting','Technical'],['space','Finding space','Tactical'],['defending','Defending','Tactical'],['transition','Changing roles','Tactical']
    ].map(([id,name,category])=>({id,name,category,sport:'Soccer'}));
    const mappings=[['dribbling','space'],['dribbling'],['passing','space'],['receiving','passing'],['shooting','passing'],['defending'],['transition','defending'],['passing','dribbling']];
    const items=[];
    EXAMPLE_THEMES.forEach((t,i)=>{
      const common={version:1,sport:'Soccer',ageMin:9,ageMax:10,ability:'Any',status:'ready',author:'CoachBuilder example',example:true,source:'Original prototype example. General planning guidance: https://www.ussoccer.com/stories/2018/02/five-things-to-know-about-playpracticeplay',skills:mappings[i],traits:[t.character]};
      items.push({...common,id:'drill-'+i,type:'drill',title:t.activity,objective:t.objective,success:t.look,playersMin:6,playersMax:18,minutes:15,setup:'Use a clearly marked space with cones, balls and small goals. Make parallel groups so every player participates; rotate roles regularly.',equipment:'Balls, cones, bibs, small goals',steps:t.task,cue:t.cue,mistake:t.mistake,response:t.response,easier:'Reduce defensive pressure and demonstrate the decision before restarting.',harder:'Ask players to recognize the opportunity without a reminder; keep the same activity rules.',diagram:[],blocks:[]});
      items.push({...common,id:'character-'+i,type:'character',title:t.character+' in action',objective:t.behavior,behavior:t.behavior,lesson:'Introduce '+t.character.toLowerCase()+' before the activity. Notice and name a specific example when players demonstrate it.',question:'When did you show '+t.character.toLowerCase()+' today? What could you try next time?',minutes:3,blocks:[]});
    });
    items.push({id:'template-1',version:1,type:'practice',title:'Passing, receiving & teamwork',sport:'Soccer',ageMin:9,ageMax:10,ability:'Any',status:'ready',author:'CoachBuilder example',example:true,skills:['passing','receiving'],traits:['Teamwork'],objective:'Recognize a teammate and receive into space.',source:'Original example assembled from the prototype library.',blocks:[{itemId:'drill-2',version:1,minutes:25},{itemId:'drill-3',version:1,minutes:25},{itemId:'character-2',version:1,minutes:3}],notes:'Allow 7 minutes for arrival, water and transitions.'});
    const db={schema:4,skills,items,seasons:[]}; addStarterLessons(db); return db;
  }
  function addStarterLessons(db) {
    // Add new bundled drafts without replacing any local edit, review, or archive.
    for (const lesson of STARTER_BIBLE_LESSONS) {
      if (!db.items.some(item => item.id === lesson.id)) db.items.push(clone(lesson));
    }
  }
  function latest(db,includeRetired=false){const m=new Map();for(const x of db.items)if(!m.has(x.id)||m.get(x.id).version<x.version)m.set(x.id,x);return [...m.values()].filter(x=>includeRetired||x.status!=='retired');}
  const get=(db,itemId,version)=>db.items.find(x=>x.id===itemId&&x.version===version);
  const current=(db,itemId)=>latest(db,true).find(x=>x.id===itemId);
  const suitable=(x,b)=>x.sport===b.sport&&b.age>=x.ageMin&&b.age<=x.ageMax&&(x.ability==='Any'||x.ability===b.ability);
  function candidates(db,b,type){return latest(db).filter(x=>x.type===type&&x.status==='ready'&&(type!=='bible'||x.reviewed===true)&&suitable(x,b)&&(type!=='drill'||b.attendance>=x.playersMin&&b.attendance<=x.playersMax));}
  function validateBrief(b,db){
    const e=[];if(!b.name.trim())e.push('Give this season a name.');if(!sports.includes(b.sport))e.push('Choose a supported sport.');
    for(const [k,lo,hi,label] of [['age',6,16,'Age'],['players',4,30,'Roster size'],['attendance',4,30,'Expected attendance'],['weeks',1,24,'Weeks'],['frequency',1,3,'Practices per week'],['duration',30,120,'Practice minutes']])if(!Number.isInteger(b[k])||b[k]<lo||b[k]>hi)e.push(`${label} must be a whole number from ${lo} to ${hi}.`);
    if(b.attendance>b.players)e.push('Expected attendance cannot exceed roster size.');
    if(!b.goals.length)e.push('Choose at least one skill goal.');
    if(b.goals.some(k=>!db.skills.some(s=>s.id===k&&s.sport===b.sport)))e.push('Choose skills for the selected sport.');
    if(!b.traits.length)e.push('Choose at least one character trait.');
    if(b.traits.some(t=>!traits.includes(t)))e.push('Choose character traits from the available list.');
    if(!['Beginner','Developing','Confident'].includes(b.ability))e.push('Choose a player experience level.');
    const drills=candidates(db,b,'drill');
    if(!drills.length)e.push('No ready drills fit this sport, age, ability and attendance. Add suitable drills to the library first.');
    for(const g of b.goals)if(!drills.some(d=>d.skills.includes(g)))e.push(`Add a ready drill linked to ${db.skills.find(s=>s.id===g)?.name||g} for this group.`);
    for(const t of b.traits)if(!candidates(db,b,'character').some(l=>l.traits.includes(t)))e.push(`Add a ready character lesson for ${t} that fits this group.`);
    if(b.faith&&!candidates(db,b,'bible').length)e.push('Add a Bible lesson, review its text and mark it ready before including Bible lessons.');
    return [...new Set(e)];
  }
  function validateItem(x,db){
    const e=[];if(!x.title?.trim())e.push('Enter a title.');if(!sports.includes(x.sport))e.push('Choose a sport.');
    if(!Number.isInteger(x.ageMin)||!Number.isInteger(x.ageMax)||x.ageMin<6||x.ageMax>16||x.ageMin>x.ageMax)e.push('Use an age range between 6 and 16, youngest first.');
    if(x.status==='ready'&&!x.skills.length)e.push('Link at least one skill.');
    if(x.skills.some(k=>!db.skills.some(s=>s.id===k&&s.sport===x.sport)))e.push('Linked skills must belong to this sport.');
    if(x.status==='ready'){
      if(!x.objective?.trim())e.push('Add a learning objective before marking ready.');
      if(x.type==='drill'){
        for(const k of ['setup','steps','cue','success'])if(!x[k]?.trim())e.push(`Add ${k==='cue'?'a coaching cue':k} before marking ready.`);
        if(!Number.isInteger(x.playersMin)||!Number.isInteger(x.playersMax)||x.playersMin<1||x.playersMax<x.playersMin||x.playersMax>30)e.push('Use a valid player range (1–30).');
        if(!Number.isInteger(x.minutes)||x.minutes<1||x.minutes>120)e.push('Suggested minutes must be 1–120.');
      }
      if(['character','bible'].includes(x.type)){
        if(!x.traits.length)e.push('Link at least one character trait.');
        if(!x.lesson?.trim()||!x.question?.trim()||!x.behavior?.trim())e.push('Add the lesson, discussion question and observable behavior.');
        if(x.type==='bible'&&(!x.scripture?.trim()||!x.reviewed))e.push('Add a Scripture reference and confirm that you reviewed the Bible lesson.');
      }
      if(x.type==='practice'){
        if(!x.blocks.some(b=>get(db,b.itemId,b.version)?.type==='drill'))e.push('Add at least one drill.');
        if(!x.blocks.some(b=>get(db,b.itemId,b.version)?.type==='character'))e.push('Add a character lesson.');
        for(const b of x.blocks){const item=get(db,b.itemId,b.version);if(!item||current(db,b.itemId)?.status==='retired'||item.status!=='ready')e.push('Every ingredient must be ready and available.');else if(item.sport!==x.sport||item.ageMin>x.ageMin||item.ageMax<x.ageMax||(item.ability!=='Any'&&item.ability!==x.ability))e.push(`${item.title} does not cover this plan’s sport, age or ability.`);if(!Number.isInteger(b.minutes)||b.minutes<1||b.minutes>120)e.push('Each block needs 1–120 whole minutes.');}
        if(x.blocks.reduce((n,b)=>n+b.minutes,0)>120)e.push('Keep the practice plan within 120 minutes.');
      }
    }
    return [...new Set(e)];
  }
  function saveItem(db,item){const errors=validateItem(item,db);if(errors.length)throw Error(errors.join('\n'));const old=current(db,item.id);const value={...clone(item),id:item.id||id(),version:old?old.version+1:1,example:false,updatedAt:new Date().toISOString()};db.items.push(value);return value;}
  function makePractice(db,b,index,options={}){
    const goal=options.focus||b.goals[index%b.goals.length];
    const all=candidates(db,b,'drill').filter(d=>d.skills.includes(goal));
    if(!all.length)throw Error('There is no ready drill for the selected focus and group.');
    const drill=all[Math.floor(index/b.goals.length)%all.length];
    const trait=b.traits[index%b.traits.length];const lesson=candidates(db,b,'character').find(l=>l.traits.includes(trait));
    if(!lesson)throw Error('A matching character lesson is missing.');
    const bible=b.faith?candidates(db,b,'bible')[index%candidates(db,b,'bible').length]:null;
    if(b.faith&&!bible)throw Error('A reviewed Bible lesson is missing.');
    const cycle=Math.floor(index/b.goals.length),stage=options.stage||(cycle===0?'Learn':cycle===1?'Revisit':'Apply');
    const reflection=bible?6:3,breaks=4,available=b.duration-reflection-breaks,opening=Math.round(available*.25),focused=Math.round(available*.45),closing=available-opening-focused;
    const group=`Plan for ${b.attendance} players. ${drill.setup}`;
    return {id:id(),index,status:'planned',revision:1,brief:clone(b),title:drill.title,focus:goal,stage,objective:drill.objective,trait,blocks:[
      {title:'Arrive & explore',minutes:opening,kind:'opening',instructions:`Introduce today’s goal: ${drill.objective} Demonstrate the selected activity, then let players try it with less pressure.`,item:clone(drill)},
      {title:drill.title,minutes:focused,kind:'drill',instructions:drill.steps+'\n\n'+(stage==='Apply'?(drill.harder||'Let players apply the skill with fewer reminders.'):(drill.easier||'Demonstrate the activity and revisit the main coaching cue.')),item:clone(drill)},
      {title:'Water & transitions',minutes:breaks,kind:'transition',instructions:'Pause for water and regroup between activities. Spread these minutes across the practice as needed.'},
      {title:'Apply & observe',minutes:closing,kind:'application',instructions:`Repeat the activity with fewer coach reminders. Watch for: ${drill.success}`,item:clone(drill)},
      {title:lesson.title,minutes:3,kind:'character',instructions:lesson.lesson,item:clone(lesson)},
      ...(bible?[{title:bible.title,minutes:3,kind:'bible',instructions:bible.lesson,item:clone(bible)}]:[])
    ],setup:group,note:options.note||'',createdAt:new Date().toISOString()};
  }
  function buildSeason(db,b,existing){
    const errors=validateBrief(b,db);if(errors.length)throw Error(errors.join('\n'));
    const count=b.weeks*b.frequency;
    if(existing?.practices.some((p,i)=>p.status==='completed'&&i>=count))throw Error('This schedule would remove a completed practice. Keep enough practices to preserve its history.');
    const practices=Array.from({length:count},(_,i)=>existing?.practices[i]?.status==='completed'?clone(existing.practices[i]):({...makePractice(db,b,i),id:existing?.practices[i]?.id||id()}));
    return {id:existing?.id||id(),brief:clone(b),practices,feedback:clone(existing?.feedback||[]),history:clone(existing?.history||[]),revision:(existing?.revision||0)+1,createdAt:existing?.createdAt||new Date().toISOString()};
  }
  function applyTemplate(db,season,index,template){
    const p=season.practices[index],b=season.brief;
    if(p.status==='completed')throw Error('Completed practices stay unchanged.');
    if(!suitable(template,b)||template.status!=='ready')throw Error('This plan does not fit the group.');
    const blocks=template.blocks.map(ref=>{const item=get(db,ref.itemId,ref.version);if(!item||current(db,ref.itemId)?.status==='retired'||item.status!=='ready'||!suitable(item,b))throw Error('An ingredient is unavailable or does not fit the group.');if(item.type==='drill'&&(b.attendance<item.playersMin||b.attendance>item.playersMax))throw Error(`${item.title} does not fit expected attendance.`);if(item.type==='bible'&&!b.faith)throw Error('This plan includes a Bible lesson; enable Bible lessons in season settings first.');return {title:item.title,minutes:ref.minutes,kind:item.type,item:clone(item),instructions:item.steps||item.lesson};});
    if(!blocks.some(x=>x.kind==='character'))throw Error('Include a character lesson in the practice template.');
    if(b.faith&&!blocks.some(x=>x.kind==='bible'))throw Error('This season includes Bible lessons. Add one to this template first.');
    const total=blocks.reduce((n,x)=>n+x.minutes,0);if(total>b.duration)throw Error(`This template needs ${total} minutes; the season allows ${b.duration}. Edit the template or season first.`);
    if(b.duration-total>10)throw Error(`This template leaves ${b.duration-total} minutes unplanned. Increase activity times or add ingredients before applying it.`);
    if(total<b.duration)blocks.push({title:'Water, transitions & recap',minutes:b.duration-total,kind:'transition',instructions:template.notes||'Allow water breaks between activities and finish with a recap.'});
    return {...clone(p),revision:p.revision+1,title:template.title,objective:template.objective,focus:template.skills[0]||p.focus,trait:blocks.find(x=>x.kind==='character')?.item?.traits?.[0]||p.trait,blocks,stage:'Template',template:{id:template.id,version:template.version},note:template.notes||''};
  }
  return {clone,id,traits,sports,types,freshBrief,seed,addStarterLessons,latest,get,current,suitable,candidates,validateBrief,validateItem,saveItem,makePractice,buildSeason,applyTemplate};
})();
if(typeof module!=='undefined')module.exports=CB;
