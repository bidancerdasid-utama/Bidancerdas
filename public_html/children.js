'use strict';
const kids=(()=>{
 const root=el('kid-space'),dialog=el('kid-dialog');
 const today=()=>dateKey(new Date()),date=d=>new Date(d+'T12:00:00');
 const plus=(d,n)=>{const a=date(d);a.setDate(a.getDate()+n);return dateKey(a)};
 const uid=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
 const names={growth:'Pertumbuhan',skill:'Perkembangan',shot:'Imunisasi',meal:'MPASI',sleep:'Tidur',journal:'Jurnal anak',moment:'Momen pertama',play:'Stimulasi',report:'Laporan PDF'};
 const labels={name:'Nama panggilan',day:'Tanggal',sex:'Jenis kelamin',weeks:'Usia kehamilan saat lahir (minggu penuh)',weight:'Berat (kg)',height:'Panjang / tinggi (cm)',head:'Lingkar kepala (cm)',note:'Catatan',title:'Judul',texture:'Tekstur',portion:'Porsi',response:'Respons anak',status:'Status',start:'Mulai',end:'Bangun'};
 const measures=['weight','height','head'];
 let data={},child='',page='',group=null,category='',equipment='',favorite=false,clock,busy=false,ticket=0;
 const base=()=> 'kd-'+child+'-',val=k=>data[k]?.value,profile=()=>val(base()+'profile');
 const profiles=()=>Object.keys(data).filter(k=>k.endsWith('-profile')).sort();
 const keys=k=>Object.keys(data).filter(x=>x.startsWith(base()+k+'-')).sort((a,b)=>val(b).day.localeCompare(val(a).day)||b.localeCompare(a));
 const add=(p,t,s='',c='')=>{const a=node(t,s,c);p.append(a);return a};
 const row=p=>add(p,'div','','kd-row');
 const btn=(p,t,fn,main=false)=>{const b=homeButton(p,t,fn);if(main)b.className='primary';return b};
 function card(p,t){const a=add(p,'section','','kd-card');if(t)add(a,'h3',t);return a}
 function months(start,end=today()){
    const a=date(start),b=date(end);
    return 12*(b.getFullYear()-a.getFullYear())+b.getMonth()-a.getMonth()-(b.getDate()<Math.min(a.getDate(),new Date(b.getFullYear(),b.getMonth()+1,0).getDate())?1:0);
 }
 function age(p){
    const m=months(p.day);
    return m<1?Math.round((Date.parse(today())-Date.parse(p.day))/86400000)+' hari':(m>=12?Math.floor(m/12)+' tahun ':'')+m%12+' bulan';
 }
 function adjusted(p){return p.weeks&&+p.weeks<37&&months(p.day)<24?plus(p.day,(40-p.weeks)*7):p.day}
 function focus(){
    if(!user.audience.startsWith('Ibu dengan')||!profile())return;
    journey('Ruang Si Kecil',profile().name+' · '+age(profile()),'Pilih aktivitas atau lihat catatan hari ini.');
    dailyActions([['Stimulasi hari ini',()=>open('play'),keys('play').some(k=>val(k).day===today())],['Jurnal anak',()=>open('journal'),keys('journal').some(k=>val(k).day===today())]]);
 }
 async function load(){
    const n=++ticket,r=await api('children');
    if(ticket!==n)return false;
    data=r.items;child=r.selected||child;
    if(!profile())child=profiles()[0]?.split('-')[1]||'';
    focus();return true;
 }
 document.addEventListener('member-ready',()=>{if(user.audience.startsWith('Ibu dengan'))load().catch(report)});
 async function open(k='',birth=''){
    if(busy)return;
    try{
        switchTab('children');root.replaceChildren();add(root,'p','Memuat…');
        if(!await load())return;
        page=k==='new'?'':k;resetPlay();render();
        if(k==='new')edit('profile','',{day:birth});
    }catch(e){root.textContent='Data belum dapat dimuat.';btn(root,'Coba lagi',()=>open(k,birth));report(e)}
 }
 function resetPlay(){
    category=equipment='';favorite=false;group=null;
    if(profile()){
        const m=months(adjusted(profile()));
        if(m>=0&&m<=36)group=Math.min(11,Math.floor(m/3));
    }
 }
 function go(k){page=k;render();window.scrollTo(0,0)}
 async function change(fn){
    if(busy)return;
    busy=root.inert=dialog.inert=true;
    try{await fn();dialog.close();focus();render()}
    catch(e){report(e)}finally{busy=root.inert=dialog.inert=false}
 }
 async function write(key,value){
    const r=await api('children',{op:value?'save':'delete',key,rev:data[key]?.rev||'',value});
    if(value)data[key]={value,rev:r.rev};else delete data[key];
 }
 function field(p,k,t,type='text',v='',required=false){
    const l=add(p,'label',t+(required?' *':''));
    const a=add(l,Array.isArray(type)?'select':type==='textarea'?'textarea':'input');a.name=k;
    if(Array.isArray(type))for(const o of type)add(a,'option',o||'Belum dipilih').value=o;
    else if(type!=='textarea')a.type=type;
    if(type==='date'){a.min='2000-01-01';a.max=today()}
    if(type==='number'){a.step=k==='weeks'?'1':'0.001';a.min=k==='weeks'?20:0.001;a.max=k==='weeks'?45:k==='head'?100:250}
    if(['text','textarea'].includes(type))a.maxLength=k==='name'?40:k==='title'?100:500;
    a.value=v;a.required=required;return a;
 }
 function modal(title){
    dialog.replaceChildren();const h=row(dialog);add(h,'h2',title);btn(h,'Tutup',()=>dialog.close());
    dialog.showModal();dialog.scrollTop=0;
 }
 dialog.oncancel=e=>{if(busy)e.preventDefault()};
 function edit(k,key='',seed={}){
    const v=val(key)||seed,isProfile=k==='profile';
    modal(isProfile?(key?'Ubah profil':'Tambah anak'):names[k]+' · '+profile().name);
    const f=add(dialog,'form');
    if(isProfile)field(f,'name',labels.name,'text',v.name,true);
    const day=field(f,'day',isProfile?'Tanggal lahir':'Tanggal','date',v.day||(isProfile?'':today()),true);
    if(!isProfile)day.min=profile().day;
    if(isProfile){
        const more=add(f,'details');add(more,'summary','Data lahir dan kesehatan (opsional)');
        const sex=field(more,'sex',labels.sex,['','P','L'],v.sex);
        sex.options[1].text='Perempuan';sex.options[2].text='Laki-laki';
        field(more,'weeks',labels.weeks,'number',v.weeks);
        for(const x of measures)field(more,x,labels[x]+' saat lahir','number',v[x]);
        field(more,'note','Riwayat kesehatan','textarea',v.note);
        more.addEventListener('invalid',()=>more.open=true,true);
    }else{
        if(k==='growth')for(const x of measures)field(f,x,labels[x],'number',v[x]);
        else if(k==='sleep'){
            day.hidden=true;day.parentElement.hidden=true;
            for(const x of ['start','end']){
                const d=new Date(+(v[x]||Date.now()));
                field(f,x,labels[x],'datetime-local',new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,19),true).step=1;
            }
        }else{
            const t=field(f,'title',({shot:'Nama vaksin dan dosis',meal:'Menu',skill:'Kemampuan yang diamati',play:'Permainan',moment:'Momen',journal:'Kondisi hari ini'})[k],'text',v.title,true);
            if(k==='play')t.readOnly=true;
            if(k==='meal')for(const x of ['texture','portion','response'])field(f,x,labels[x],'text',v[x]);
            if(k==='shot')field(f,'status','Status',['Sudah diberikan'],v.status||'Sudah diberikan');
            if(k==='play')field(f,'response',labels.response,['Sudah dicoba','Anak menyukainya','Belum tertarik','Coba lagi nanti'],v.response||'Sudah dicoba');
        }
        field(f,'note','Catatan (opsional)','textarea',v.note);
    }
    add(f,'button','Simpan','primary').type='submit';
    f.onsubmit=e=>{
        e.preventDefault();const obj=Object.fromEntries(new FormData(f));
        change(async()=>{
            const id=isProfile&&!key?uid(8):child;
            if(k==='sleep'){
                obj.day=obj.start.slice(0,10);
                for(const x of ['start','end'])obj[x]=String(Date.parse(obj[x]));
            }
            await write(key||'kd-'+id+'-'+k+(isProfile?'':'-'+uid(6)),obj);
            if(isProfile){child=id;resetPlay()}
        });
    };
 }
 function describe(v){
    return Object.entries(v).filter(([k,x])=>x&&k!=='day').map(([k,x])=>labels[k]+': '+(['start','end'].includes(k)?new Date(+x).toLocaleString('id-ID'):x)).join(' · ')+(v.end?' · '+Math.round((v.end-v.start)/60000)+' menit':'');
 }
 function history(k){
    const c=card(root,'Riwayat '+names[k].toLowerCase());
    if(!keys(k).length)add(c,'p','Belum ada catatan.');
    for(const key of keys(k)){
        const a=add(c,'article'),v=val(key);add(a,'strong',wellness.long(v.day));add(a,'p',describe(v));
        const r=row(a);btn(r,'Ubah',()=>edit(k,key));btn(r,'Hapus',()=>{if(confirm('Hapus catatan ini?'))change(()=>write(key,null))});
    }
 }
 function render(){
    clearInterval(clock);root.replaceChildren();
    el('page-title').textContent=page==='play'?'Stimulasi Anak':'Ruang Si Kecil';
    const p=profile(),hero=add(root,'div','','kd-banner'),copy=add(hero,'div');
    add(copy,'small',names[page]||'RUANG SI KECIL');add(copy,'h2',p?p.name+' · '+age(p):'Temani si kecil tumbuh');
    if(p&&adjusted(p)!==p.day)add(copy,'p',adjusted(p)>today()?'Usia koreksi belum mencapai nol. Diskusikan aktivitas dengan dokter.':'Perkiraan usia koreksi untuk bermain · '+age({day:adjusted(p)}));
    add(hero,'span','','kd-art'+(p&&months(p.day)>=12?' big':''));
    const bar=row(root);
    if(page)btn(bar,'‹ Ringkasan',()=>go(''));
    if(p){
        const s=add(bar,'select');s.setAttribute('aria-label','Pilih anak');
        for(const key of profiles())add(s,'option',val(key).name+' · '+val(key).day).value=key.split('-')[1];
        s.value=child;s.onchange=()=>change(async()=>{
            const next=s.value;s.value=child;
            await api('children',{op:'focus',child:next});
            child=next;resetPlay();
        });
        btn(bar,'Ubah profil',()=>edit('profile',base()+'profile'));
    }
    btn(bar,'+ Tambah anak',()=>edit('profile'),!p);
    if(!p&&page!=='play'){
        add(card(root,'Mulai dari sini'),'p','Cukup nama panggilan dan tanggal lahir. Ibu juga bisa memilih permainan tanpa profil.');
        btn(root,'Coba stimulasi',()=>go('play'));return;
    }
    if(!page){
        const r=add(root,'div','','kd-grid');
        for(const [k,t] of Object.entries(names)){
            const b=btn(r,t,()=>go(k));b.prepend(portalSymbol(({growth:'weight-scale',skill:'checklist',shot:'agenda',meal:'favorites',sleep:'home',journal:'ebooks',moment:'nifas',play:'shoe-prints',report:'articles'})[k]));
            if(k!=='report')add(b,'small',val(base()+'timer')&&k==='sleep'?'Timer aktif':val(keys(k)[0])?.day||'Buka ›');
        }
        return;
    }
    if(page==='report')return printView();
    if(page==='play'){games();if(p)history('play');return}
    const c=card(root,names[page]);
    if(page==='growth')charts(c,p);
    if(page==='skill'){
        add(c,'p','Catat hal baru yang terlihat saat bermain. Jika kemampuan yang sebelumnya ada menghilang atau Ibu khawatir, segera konsultasikan dengan tenaga kesehatan.');
        if(group!==null)for(const game of childGames.slice(group*6,group*6+6))btn(c,game.area+' · '+game.title,()=>edit('skill','',{title:game.area+' · '+game.title,note:'Yang saya amati: '}));
    }
    if(page==='shot'){
        add(c,'p','Gunakan jadwal dari Buku KIA atau petugas imunisasi. Pengingat tampil di Agenda.');
        btn(c,'Jadwalkan imunisasi',()=>plan('Imunisasi'));
        if(!el('baby-dob').closest('[hidden]'))btn(c,'Lihat acuan jadwal',()=>{switchTab('tools');el('baby-dob').value=p.day;el('baby-dob').scrollIntoView({block:'center'})});
    }
    if(page==='meal')btn(c,'Rencanakan menu di Agenda',()=>plan('MPASI'));
    if(page==='sleep')sleep(c);
    if(page==='moment'){
        add(c,'p','Foto tersimpan terenkripsi hanya di browser ini. Simpan foto asli dan ingat sandi album.');
        btn(c,'Album foto',()=>{modal('Album '+p.name);openBumpAlbum(dialog,user.login+'/child/'+child,()=>null).catch(report)});
    }
    btn(c,'Tambah catatan',()=>edit(page),true);
    history(page);
 }
 function plan(t){openTask(true);el('task-form').elements.title.value=t+' · '+profile().name+' · '}
 function sleep(c){
    const key=base()+'timer',v=val(key);
    if(!v){btn(c,'Mulai tidur',()=>change(()=>write(key,{day:today(),start:String(Date.now())})));return}
    const label=add(c,'strong');
    const tick=()=>label.textContent='Tidur · '+Math.floor((Date.now()-v.start)/60000)+' menit';
    tick();clock=setInterval(tick,1000);
    btn(c,'Bangun dan simpan',()=>change(async()=>{
        const recordKey=base()+'sleep-'+uid(6);
        const value={...v,end:String(Date.now()),note:''};
        const r=await api('children',{op:'save',key:recordKey,rev:'',value,stopTimer:data[key].rev});
        data[recordKey]={value,rev:r.rev};delete data[key];
    }));
    btn(c,'Batalkan timer',()=>{if(confirm('Batalkan timer tidur?'))change(()=>write(key,null))});
 }
 function printView(){
    const c=card(root,'Pilih isi laporan'),checks=[];
    for(const [k,t] of Object.entries(names))if(k!=='report'){
        const l=add(c,'label'),a=add(l,'input');a.type='checkbox';a.value=k;checks.push(a);l.append(' '+t+' ('+keys(k).length+')');
    }
    btn(c,'Cetak / Simpan PDF',()=>{
        if(!checks.some(a=>a.checked))return showToast('Pilih bagian laporan.');
        const paper=add(document.body,'section');paper.id='kid-paper';
        add(paper,'h2',profile().name+' · Lahir '+profile().day);
        for(const a of checks)if(a.checked){
            add(paper,'h2',names[a.value]);
            for(const key of keys(a.value))add(paper,'article',val(key).day+' · '+describe(val(key)));
        }
        try{window.print()}finally{paper.remove()}
    },true);
 }
 function charts(c,p){
    add(c,'p','Biru menunjukkan pengukuran anak berdasarkan usia kalender. '+(!p.sex?'Lengkapi jenis kelamin di profil untuk melihat median WHO.':adjusted(p)!==p.day?'Untuk bayi prematur, bahas grafik dengan dokter. Median disembunyikan.':'Garis hijau menunjukkan median WHO menurut jenis kelamin hingga 60 bulan, bukan target atau diagnosis.'));
    add(c,'small','Catat panjang berbaring sebelum 24 bulan dan tinggi berdiri mulai 24 bulan.');
    for(const field of measures){
        const points=[p,...keys('growth').reverse().map(val)].filter(v=>v[field]).sort((a,b)=>a.day.localeCompare(b.day)).map(v=>[(Date.parse(v.day)-Date.parse(p.day))/2629800000,+v[field]]);
        if(!points.length)continue;
        add(c,'h3',labels[field]+' · '+points.at(-1)[1]);
        const end=Math.max(3,Math.ceil(points.at(-1)[0]));
        const ref=(p.sex&&adjusted(p)===p.day?childMedian[p.sex][field]:[]).slice(0,end+1).map((y,x)=>[x,y]);
        const ys=points.concat(ref).map(a=>a[1]),min=Math.max(0,Math.floor(Math.min(...ys))-1),max=Math.ceil(Math.max(...ys))+1;
        const x=i=>36+244*i/end,y=v=>112-(v-min)*96/(max-min);
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 306 144');svg.setAttribute('class','kd-chart');svg.setAttribute('role','img');svg.setAttribute('aria-label',labels[field]+' menurut usia dalam bulan');
        function draw(t,attrs,text=''){const a=document.createElementNS(svg.namespaceURI,t);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);a.textContent=text;svg.append(a)}
        for(const v of [min,(min+max)/2,max]){
            draw('path',{d:'M36 '+y(v)+'h244',stroke:'#d2e2e8'});draw('text',{x:1,y:y(v)+4,'font-size':12},v);
        }
        draw('text',{x:35,y:134,'font-size':12},'0 bulan');draw('text',{x:297,y:134,'font-size':12,'text-anchor':'end'},end+' bulan');
        for(const line of [ref,points])if(line.length)draw('polyline',{points:line.map(([i,v])=>x(i)+','+y(v)).join(' '),fill:'none',stroke:line===ref?'#008471':'#2555ad','stroke-width':2});
        for(const [i,v] of points)draw('circle',{cx:x(i),cy:y(v),r:3.5,fill:'#2555ad'});
        c.append(svg);
    }
 }
 function games(){
    const p=profile(),filter=card(root,'Bermain bersama'),favorites=val(base()+'fav')?.ids||[];
    const ages=field(filter,'age','Usia permainan',['',...Array.from({length:12},(_,i)=>i*3+' sampai '+(i===11?'36':'sebelum '+(i+1)*3)+' bulan')]);
    ages.selectedIndex=group===null?0:group+1;
    ages.onchange=()=>{group=ages.selectedIndex?ages.selectedIndex-1:null;category=equipment='';favorite=false;render()};
    add(filter,'small','Dampingi selama bermain. Gunakan benda besar, bersih, utuh, tanpa bagian kecil. Ikuti respons anak, berhenti jika lelah atau tidak nyaman. Tidak ada target yang harus dicapai.');
    if(p&&group!==null&&group!==Math.min(11,Math.floor(months(adjusted(p))/3)))add(filter,'strong','Menjelajahi usia lain. Sesuaikan dengan kesiapan anak.');
    if(group===null){add(filter,'p','Pilih usia untuk menjelajah kegiatan dari lahir hingga 36 bulan.');return}
    const list=childGames.slice(group*6,group*6+6);
    const n=Math.floor(Date.parse(today())/86400000);
    const week=add(filter,'details');add(week,'summary','7 hari bermain');
    for(let i=0;i<7;i++){
        const d=plus(today(),i);
        btn(week,wellness.long(d)+' · '+list[(n+i)%6].title,()=>detail(list[(n+i)%6]));
    }
    const all=card(root,'Pilihan hari ini');
    add(all,'small','Satu ide untuk dicoba. Ulangi kegiatan favorit kapan saja.');
    btn(all,list[n%6].title,()=>detail(list[n%6]),true);
    const selectors=card(root,'Semua permainan');
    add(selectors,'small','Usia adalah panduan. Pilih sesuai kemampuan anak. Acuan umum: Buku KIA 2024 dan UNICEF Parenting.');
    field(selectors,'area','Kemampuan',['',...new Set(list.map(g=>g.area))],category).onchange=e=>{category=e.target.value;render()};
    field(selectors,'equipment','Alat',['',...new Set(list.map(g=>g.tool))],equipment).onchange=e=>{equipment=e.target.value;render()};
    if(p)btn(selectors,favorite?'Lihat semua':'Favorit saja',()=>{favorite=!favorite;render()});
    const grid=add(root,'div','','kd-list');
    for(const g of list){
        if(category&&category!==g.area||equipment&&equipment!==g.tool||favorite&&!favorites.includes(g.id))continue;
        const a=card(grid,g.title);add(a,'small',g.area+' · '+g.tool);btn(a,'Cara bermain',()=>detail(g));
    }
    if(!grid.children.length)add(grid,'p','Tidak ada permainan dengan pilihan ini.');
    function detail(g){
        modal(g.title);
        const a=card(dialog,g.area+' · '+g.tool);
        add(a,'p',g.steps);add(a,'small','Beri jeda. Perhatikan suara, gerak atau ekspresinya. Ikuti minatnya dan jangan memaksa.');
        if(!p){btn(a,'Tambah profil untuk menyimpan',()=>{dialog.close();edit('profile')});return}
        const saved=favorites.includes(g.id);
        btn(a,saved?'Hapus dari favorit':'Simpan favorit',()=>change(()=>write(base()+'fav',{ids:saved?favorites.filter(i=>i!==g.id):[...favorites,g.id]})));
        btn(a,'Catat respons',()=>{dialog.close();edit('play','',{title:g.title})},true);
    }
 }
 document.addEventListener('portal-tab',e=>{if(e.detail!=='children'){clearInterval(clock);ticket++}});
 return {open};
})();
