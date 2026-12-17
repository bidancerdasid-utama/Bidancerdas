'use strict';
// Educational copy in developmental windows. Reference: NHS Best Start, week-by-week pregnancy guide.
function weekNotes(w){
    const rows=[
        [4,'Usia dihitung dari awal haid terakhir, termasuk waktu sebelum pembuahan.','Tanda awal kehamilan bisa belum terasa.'],
        [6,'Struktur awal otak dan tulang belakang mulai terbentuk.','Payudara bisa terasa sensitif. Catat bila muncul keluhan.'],
        [8,'Tunas lengan dan kaki mulai berkembang.','Mual bisa muncul kapan saja sepanjang hari.'],
        [10,'Jari tangan dan kaki semakin terbentuk.','Perubahan penciuman bisa memengaruhi selera makan.'],
        [12,'Si kecil mulai bergerak meski biasanya belum terasa oleh ibu.','Ibu bisa lebih mudah lelah. Catat kualitas tidurmu.'],
        [14,'Tulang dan otot terus berkembang.','Sebagian ibu mulai merasa lebih bertenaga.'],
        [16,'Otot wajah mulai bisa bergerak.','Perut bisa mulai terlihat lebih membulat.'],
        [18,'Tulang semakin mengeras dan pendengaran berkembang.','Sebagian ibu mulai merasakan gerakan seperti gelembung kecil.'],
        [20,'Si kecil makin aktif menggerakkan lengan dan kaki.','Perubahan postur bisa membuat punggung terasa pegal.'],
        [22,'Lapisan pelindung mulai menyelimuti kulit si kecil.','Perut yang membesar dapat mengubah posisi tidur yang nyaman.'],
        [24,'Pendengaran berkembang dan si kecil bisa merespons suara.','Gerakan bayi bisa makin jelas. Kenali pola yang biasa dirasakan.'],
        [26,'Paru-paru terus berkembang.','Sebagian ibu merasakan panas di dada setelah makan.'],
        [28,'Kelopak mata mulai bisa membuka.','Pola tidur ibu bisa berubah. Catat apa yang membuatmu nyaman.'],
        [30,'Otak berkembang dan lapisan lemak bertambah.','Perubahan pusat berat tubuh bisa memengaruhi keseimbangan.'],
        [32,'Ruang gerak berubah seiring pertumbuhan bayi.','Jenis gerakan bisa berbeda. Segera cari bantuan bila pola gerak berubah atau berkurang.'],
        [34,'Si kecil terus menambah berat dan berlatih gerakan bernapas.','Ibu bisa lebih sering ingin buang air kecil.'],
        [36,'Lapisan lemak bertambah dan posisi bayi dapat berubah.','Perut bisa terasa mengencang. Bahas pola kontraksi dengan tenaga kesehatan.'],
        [38,'Organ tubuh terus mengalami pematangan menjelang kelahiran.','Sebagian ibu merasakan tekanan di panggul.'],
        [40,'Si kecil tetap bergerak menjelang persalinan.','Catat pertanyaan tentang tanda persalinan dan periksa rencana transportasi.'],
        [43,'Tanggal perkiraan lahir sudah tiba atau terlewati.','Hubungi bidan atau dokter untuk rencana pemeriksaan berikutnya.']
    ];
    return rows.find(x=>w<x[0]).slice(1);
}

// Original stage illustration. All geometry and palette values are internal constants.
function bumpArtwork(tab,week){
    const early=week!==null&&week<10;
    const baby=early?'<path d="M140 42C91 22 66 109 129 128Q149 130 137 116Q121 105 133 92C166 90 170 54 140 42" fill="url(#peach)"/>':'';
    const art=(tab===0||tab===3)&&!early?'<img alt="" src="bump-'+(week===null?1:week<15?0:week<19?'1x':week<23?'3x':week<28?1:week<34?'6x':2)+'.webp">':'';
    const drawings=[baby,
        '<rect x="69" y="32" rx="14" width="114" height="104" fill="white"/><path d="M70 63V48Q70 32 86 32H167Q183 32 183 48V63" fill="#ec7896"/><path d="M96 23v22m58-22v22m-51 52 15 14 30-32" stroke="#177c76" stroke-width="10" stroke-linecap="round" fill="none"/>',
        '<rect x="68" y="27" width="116" height="112" rx="25" fill="url(#mint)"/><path d="M86 62Q125 27 165 62L151 85Q125 73 100 85Z" fill="white"/><path d="M125 77l13-24" stroke="#da5373" stroke-width="6"/><path d="M91 117h18m32 0h18" stroke="white" stroke-width="8" stroke-linecap="round"/>',
        baby,
        '<rect x="105" y="25" width="40" height="30" rx="8" stroke="#147069" stroke-width="8" fill="none"/><rect x="56" y="45" width="138" height="89" rx="20" fill="url(#mint)"/><path d="M125 67v44M103 89h44" stroke="white" stroke-width="14"/>',
        '<path d="M55 36q34-11 70 6 36-17 70-6v94q-35-8-70 5-35-13-70-5Z" fill="#fff"/><path d="M125 42v93M70 60h39M70 77h39M70 94h23" stroke="#5ab5a7" stroke-width="4"/><path d="M160 101C109 63 150 48 160 68C175 48 206 66 160 101" fill="#ed7995"/>'
    ];
    return '<svg viewBox="0 0 250 165"><defs><radialGradient id="peach" cx=".35" cy=".25" r=".8"><stop stop-color="#fff2d8"/><stop offset=".6" stop-color="#ffbb9c"/><stop offset="1" stop-color="#df796f"/></radialGradient><linearGradient id="mint" x2="1" y2="1"><stop stop-color="#55c5b2"/><stop offset="1" stop-color="#08766d"/></linearGradient></defs><circle cx="125" cy="82" r="79" fill="#fffaf2"/><circle cx="125" cy="82" r="70" fill="#fce2de"/><g fill="#e4959c"><circle cx="34" cy="64" r="7"/><circle cx="213" cy="116" r="5"/></g><path d="M35 100q5 16 17 17-12 1-17 17-2-16-16-17 14-1 16-17M215 22q4 13 14 14-10 1-14 14-3-13-14-14 11-1 14-14" fill="#258c80"/>'+drawings[tab]+'</svg>'+art;
}

// Local-only vault. No photo, passphrase or encryption key goes into portal requests.
async function openBumpAlbum(parent,login,weekOf,childBirth=null){
    const {button,box,today,long}=wellness;
    const host=box(parent,'pg-vault'),message=node('p','');
    host.append(message);
    if(!window.indexedDB||!crypto.subtle){message.textContent='Album memerlukan HTTPS dan penyimpanan browser.';return}
    const enc=new TextEncoder(),aad=enc.encode('BidanCerdas/album/'+login);
    const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',aad))).join('.');
    const db=await new Promise(resolve=>{
        const r=indexedDB.open('bc-album',1);
        r.onupgradeneeded=()=>r.result.createObjectStore('vault');
        r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null);
    });
    if(!db){message.textContent='Penyimpanan perangkat tidak tersedia.';return}
    const dialog=parent.closest('dialog');
    if(!host.isConnected||!dialog.open){db.close();return}
    dialog.addEventListener('close',()=>{db.close();host.replaceChildren()},{once:true});
    function read(){
        return new Promise((resolve,reject)=>{
            const r=db.transaction('vault').objectStore('vault').get(id);
            r.onsuccess=()=>resolve(r.result);r.onerror=reject;
        });
    }
    let entry;
    try{entry=await read()}catch{message.textContent='Album tidak dapat dibaca.';return}
    const unlock=node('form','');
    unlock.innerHTML='<label>Kunci album pribadi<input type="password" autocomplete="off" minlength="12" required></label>';
    if(!entry)unlock.innerHTML+='<label>Ulangi kunci<input type="password" autocomplete="off" required></label>';
    message.textContent=entry?'Masukkan kunci album untuk membuka foto.':'Buat kunci minimal 12 karakter, berbeda dari sandi akun. Tanpa kunci foto tidak bisa dipulihkan. Album hanya tersedia di browser ini.';
    unlock.append(node('button',entry?'Buka album':'Buat album','pm-primary'));host.append(unlock);
    unlock.onsubmit=async e=>{
        e.preventDefault();
        const pass=unlock.elements[0].value;
        if(!entry&&pass!==unlock.elements[1].value){message.textContent='Kunci belum sama.';return}
        unlock.inert=true;
        try{
            const salt=entry?.salt||crypto.getRandomValues(new Uint8Array(16));
            const material=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
            const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
            const params=iv=>({name:'AES-GCM',iv,additionalData:aad});
            let photos=entry?JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(params(entry.iv),key,entry.data))):[];
            async function store(list){
                const iv=crypto.getRandomValues(new Uint8Array(12));
                const data=await crypto.subtle.encrypt(params(iv),key,enc.encode(JSON.stringify(list)));
                const next={salt,iv,data,version:crypto.randomUUID()};
                await new Promise((resolve,reject)=>{
                    const tx=db.transaction('vault','readwrite'),s=tx.objectStore('vault'),r=s.get(id);
                    r.onsuccess=()=>{if(r.result?.version!==entry?.version)tx.abort();else s.put(next,id)};
                    tx.oncomplete=resolve;tx.onabort=reject;
                });
                photos=list;entry=next;
            }
            if(!entry)await store([]);
            unlock.reset();unlock.remove();
            const form=node('form',''),gallery=box(host,'pg-album');
            form.innerHTML='<label>Tanggal<input required type="date" min="2000-01-01" name="day"></label><label>Pilih JPG, PNG atau WebP (maks. 5 MB)<input required type="file" accept="image/jpeg,image/png,image/webp" name="photo"></label>';
            form.elements.day.value=form.elements.day.max=today();
            if(childBirth){
                form.elements.day.min=childBirth;
                const label=node('label','Cerita momen ini (opsional)'),caption=node('textarea','');
                caption.maxLength=500;caption.name='caption';label.append(caption);form.append(label);
            }
            form.append(node('button','Simpan di perangkat','pm-primary'));host.insertBefore(form,gallery);
            function draw(){
                gallery.replaceChildren();message.textContent=photos.length+' dari 42 foto · Tutup untuk mengunci album.';
                photos.map((x,i)=>({x,i})).sort((a,b)=>b.x.day.localeCompare(a.x.day)).forEach(({x,i})=>{
                    const w=weekOf(x.day),row=box(gallery,'well-entry',long(x.day)+(w!==null&&w>=0&&w<=42?' · Minggu '+w:'')),pic=node('img','');
                    pic.src=x.src;pic.alt='Foto pribadi';row.append(pic);if(childBirth&&x.caption)row.append(node('p',x.caption));
                    button(row,'Hapus foto',async()=>{
                        if(!confirm('Hapus foto ini dari perangkat?'))return;
                        host.inert=true;
                        try{await store(photos.filter((_,j)=>j!==i));draw()}catch{message.textContent='Gagal menghapus. Buka ulang album.'}
                        finally{host.inert=false}
                    });
                });
            }
            draw();
            form.onsubmit=async event=>{
                event.preventDefault();
                const file=form.elements.photo.files[0];
                if(photos.length>=42||file.size>5242880||!['image/jpeg','image/png','image/webp'].includes(file.type)){
                    message.textContent='Periksa jenis, ukuran atau kapasitas album.';return;
                }
                host.inert=true;
                try{
                    const img=await createImageBitmap(file),canvas=document.createElement('canvas');
                    const scale=Math.min(1,900/Math.max(img.width,img.height));
                    canvas.width=Math.max(1,img.width*scale);canvas.height=Math.max(1,img.height*scale);
                    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close();
                    const photo={day:form.elements.day.value,src:canvas.toDataURL('image/jpeg',.8)};
                    if(childBirth)photo.caption=form.elements.caption.value;
                    await store([photo,...photos]);
                    if(childBirth)form.elements.caption.value='';
                    form.elements.photo.value='';draw();
                }catch{message.textContent='Foto gagal disimpan. Periksa file dan ruang perangkat, lalu buka ulang album.'}
                finally{host.inert=false}
            };
        }catch{message.textContent='Periksa kunci dan akses penyimpanan browser.'}
        finally{unlock.inert=false}
    };
}
