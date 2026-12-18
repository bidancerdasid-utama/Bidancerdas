        function toggleMobileLandingMenu() {
            const menu = document.getElementById('mobile-landing-menu');
            const icon = document.getElementById('mobile-menu-icon');
            if (!menu) return;
            const isHidden = menu.classList.contains('hidden');
            menu.classList.toggle('hidden');
            if (icon) {
                icon.className = isHidden ? 'fa-solid fa-xmark text-base' : 'fa-solid fa-bars text-sm';
            }
        }

        function switchTab(tabName, detail='') {
            portalBack.visit(tabName,detail);
            document.dispatchEvent(new CustomEvent("portal-tab",{detail:tabName}));
            document.querySelectorAll('.dashboard-tab').forEach(el => el.classList.add('hidden'));
            const targetTab = document.getElementById(`tab-${tabName}`);
            if (targetTab) targetTab.classList.remove('hidden');

            const titles = {
                children:'Ruang Si Kecil',home: 'Aplikasi Cerdas', agenda:'Agenda saya', features:'Semua fitur',
                tools: 'Tools Kesehatan Ibu & Anak',
                articles: 'Artikel Edukasi Terlengkap',
                ebooks: 'Perpustakaan Digital',
                products: 'Produk Rekomendasi Bidan',
                records:'Riwayat Saya',favorites:'Favorit Saya',help:'Bantuan',profile: 'Profil & Langganan'
            };
            const pageTitle = document.getElementById('page-title');
            if (pageTitle && titles[tabName]) pageTitle.textContent = titles[tabName];

            window.scrollTo({ top: 0, behavior: 'instant' });
}
        function setArticleCategory(cat) {
            selectedArticleCategory = cat;
            document.querySelectorAll('.cat-btn').forEach(btn => {
                const isMatch = btn.textContent.trim().startsWith(cat) || (cat === 'Semua' && btn.textContent.includes('Semua'));
                if (isMatch) {
                    btn.className = 'cat-btn px-4 py-2 rounded-full text-xs font-bold bg-tosca-600 text-white shrink-0';
                } else {
                    btn.className = 'cat-btn px-4 py-2 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-tosca-50 shrink-0';
                }
            });
            renderArticles();
        }

        function setEbookFilter(filterType) {
            selectedEbookFilter = filterType;
            document.querySelectorAll('.eb-filter-btn').forEach(btn => {
                const active = (filterType === 'all' && btn.textContent.includes('Semua')) ||
                               (filterType === 'free' && btn.textContent.includes('Ringkasan')) ||
                               (filterType === 'paid' && btn.textContent.includes('Premium'));
                btn.className = active
                    ? 'eb-filter-btn px-4 py-2 rounded-xl text-xs font-bold bg-tosca-600 text-white'
                    : 'eb-filter-btn px-4 py-2 rounded-xl text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-tosca-50';
            });
            renderEbooks();
        }

        function calculateHPL() {
            const hphtVal = document.getElementById('hpht-input').value;
            if (!validDate(hphtVal)) {
                showToast("Silakan pilih tanggal HPHT Bunda terlebih dahulu.");
                return;
            }
            const hpht = new Date(hphtVal + 'T00:00:00');
            const hpl = new Date(hpht);
            hpl.setDate(hpl.getDate() + 280);

            const today = new Date();
            const diffDays = Math.floor((today - hpht) / (1000 * 60 * 60 * 24));
            const weeks = Math.max(0, Math.floor(diffDays / 7));
            const days = Math.max(0, diffDays % 7);

            let trimester = "Trimester 1 (0 - 13 Minggu)";
            let info = "Fokus pada asupan Asam Folat, istirahat cukup, dan makan porsi kecil tapi sering.";
            if (weeks > 42) {
                trimester = 'Periksa kembali HPHT';
                info = 'Jika masih hamil, segera hubungi fasilitas kesehatan untuk pemeriksaan.';
            } else if (weeks >= 14 && weeks <= 27) {
                trimester = "Trimester 2 (14 - 27 Minggu)";
                info = "Diskusikan jadwal kontrol dan pemeriksaan USG dengan bidan atau dokter.";
            } else if (weeks >= 28) {
                trimester = "Trimester 3 (28 - 40+ Minggu)";
                info = "Persiapkan tas persalinan dan pantau gerakan janin.";
            }

            document.getElementById('res-hpl-date').textContent = hpl.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
            document.getElementById('res-gestational-age').textContent = weeks>42 ? "Di luar rentang" : `${weeks} Minggu ${days} Hari`;
            document.getElementById('res-trimester').textContent = trimester;
            document.getElementById('res-fetus-info').textContent = info;
            document.getElementById('hpl-result').classList.remove('hidden');

save('hpl',{summary:hphtVal+' → '+el('res-hpl-date').textContent})
}
        for(const [result,inputs] of Object.entries({
            'diet-result':['diet-weight','diet-height','diet-age','diet-condition'],
            'hpl-result':['hpht-input'],'immunization-result':['baby-dob']
        }))for(const id of inputs)document.getElementById(id)?.addEventListener('input',()=>{
            document.getElementById(result).classList.add('hidden');
        });
        function calculateDiet() {
            const weight = parseFloat(document.getElementById('diet-weight').value);
            const height = parseFloat(document.getElementById('diet-height').value);
            const cond = document.getElementById('diet-condition').value;

            if (!weight || !height || weight <= 20 || height <= 100 || height>250 || weight>350) {
                showToast("Masukkan berat badan (kg) dan tinggi badan (cm) yang valid.");
                return;
            }

            const hMeter = height / 100;
            const bmi = (weight / (hMeter * hMeter)).toFixed(1);
            const age = document.getElementById('diet-age').value;
            const base = {19:2250,30:2150}[age];
            const extra = {tm1:180,tm23:300,busui:330,busui2:400,promil:0}[cond];
            if (!age || extra===undefined) return showToast('Pilih usia dan fase ibu.');
            const energy = base ? (base+extra)+' kkal per hari' : 'Tidak tersedia untuk usia ini';
            const tips = 'IMT dihitung dari berat dan tinggi yang dimasukkan. Acuan energi memakai kelompok usia dan fase. Untuk kebutuhan pribadi, konsultasikan dengan ahli gizi.';
            const phase = document.getElementById('diet-condition').selectedOptions[0].text;
            save('gizi',{summary:weight+' kg, '+height+' cm, '+phase+', IMT '+bmi+', acuan energi kelompok: '+energy});
            document.getElementById('res-bmi').textContent = `${bmi} kg/m²`;
            document.getElementById('res-calories').textContent = energy;
            document.getElementById('res-diet-tips').textContent = tips;
            document.getElementById('diet-result').classList.remove('hidden');
        }

        const FETUS_DATA = {
            4:  { fruit: "Biji Selasih", size: "± 2 mm", weight: "< 1 gr", desc: "Kantung kehamilan mulai terbentuk dan bakal jantung mulai berdetak halus." },
            8:  { fruit: "Buah Raspberry", size: "± 1.6 cm", weight: "± 1 gr", desc: "Jari tangan dan kaki mulai terbentuk, detak jantung janin sudah terlihat jelas saat USG." },
            12: { fruit: "Jeruk Nipis", size: "± 5.4 cm", weight: "± 14 gr", desc: "Organ vital telah terbentuk lengkap dan janin mulai aktif bergerak di dalam rahim." },
            16: { fruit: "Buah Alpukat", size: "± 11.6 cm", weight: "± 100 gr", desc: "Otot wajah berkembang, janin mulai bisa mendengar suara detak jantung dan suara lembut Bunda." },
            20: { fruit: "Buah Pisang", size: "± 25 cm", weight: "± 300 gr", desc: "Pertengahan kehamilan! Tendangan lembut si kecil mulai terasa dan jenis kelamin dapat dilihat lewat USG." },
            24: { fruit: "Jagung Manis", size: "± 30 cm", weight: "± 600 gr", desc: "Paru-paru mulai memproduksi surfaktan dan pendengaran janin semakin tajam merespons musik atau suara ayah." },
            28: { fruit: "Terong Ungu", size: "± 37 cm", weight: "± 1.000 gr", desc: "Memasuki Trimester 3! Janin sudah bisa membuka dan menutup mata serta memiliki siklus tidur." },
            32: { fruit: "Buah Nanas", size: "± 42 cm", weight: "± 1.700 gr", desc: "Lapisan lemak bawah kulit bertambah sehingga kulit janin tampak lebih halus dan berisi." },
            36: { fruit: "Buah Pepaya", size: "± 47 cm", weight: "± 2.600 gr", desc: "Kepala janin mulai turun ke panggul. Pastikan tas persalinan & Buku KIA sudah siap." },
            40: { fruit: "Buah Semangka", size: "± 51 cm", weight: "± 3.300 gr", desc: "Janin siap lahir sepenuhnya! Pantau tanda kontraksi teratur dan segera hubungi tenaga kesehatan." }
        };

        const BABY_MILESTONES = {
            "0-3": { title: "Fase Adaptasi Newborn (0 – 3 Bulan)", desc: "Mulai mengangkat kepala saat tengkurap (tummy time), memfokuskan pandangan pada wajah Bunda, dan membalas senyuman." },
            "4-6": { title: "Fase Tengkurap & Ceria (4 – 6 Bulan)", desc: "Belajar berguling bolak-balik, meraih benda di depannya, tertawa nyaring, dan siap memulai MPASI di usia genap 6 bulan." },
            "7-9": { title: "Fase Duduk & Merangkak (7 – 9 Bulan)", desc: "Duduk tegak tanpa bantuan, mulai merangkak mengeksplorasi ruangan, dan mengoceh suku kata seperti 'ma-ma' atau 'ba-ba'." },
            "10-12": { title: "Fase Berdiri & Langkah Pertama (10 – 12 Bulan)", desc: "Belajar berdiri berpegangan, melambaikan tangan (dadah), menjimpit makanan kecil, dan mulai melangkah." },
            "13-18": { title: "Fase Berjalan Lancar (13 – 18 Bulan)", desc: "Berjalan mandiri dengan stabil, mengucapkan 5-15 kata bermakna, dan menunjuk benda yang diinginkan." },
            "19-24": { title: "Fase Aktif Bicara & Berlari (19 – 24 Bulan)", desc: "Mampu berlari kecil, menyusun kalimat 2 kata, meniru aktivitas orang tua, dan mulai siap dilatih toilet training." }
        };

        function switchGrowthMode(mode) {
            const isFetus = mode === 'fetus';
            document.getElementById('growth-fetus-control').classList.toggle('hidden', !isFetus);
            document.getElementById('growth-baby-control').classList.toggle('hidden', isFetus);
            document.getElementById('growth-tab-fetus').className = isFetus
                ? 'py-2 rounded-lg text-xs font-bold bg-white text-tosca-700 shadow-sm transition'
                : 'py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
            document.getElementById('growth-tab-baby').className = !isFetus
                ? 'py-2 rounded-lg text-xs font-bold bg-white text-tosca-700 shadow-sm transition'
                : 'py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';

            if (isFetus) {
                updateFetusGrowth(document.getElementById('fetus-week-slider').value);
            } else {
                updateBabyGrowth(document.getElementById('baby-age-select').value);
            }
        }

        function updateFetusGrowth(weekVal) {
            const week = parseInt(weekVal, 10) || 24;
            const label = document.getElementById('fetus-week-label');
            if (label) label.textContent = `${week} Minggu`;
            const data = FETUS_DATA[week] || FETUS_DATA[24];
            const card = document.getElementById('growth-display-card');
            if (!card) return;
            card.innerHTML = `
                <div class="flex items-center justify-between border-b border-amber-200/70 pb-2.5">
                    <div>
                        <span class="text-[10px] font-bold uppercase text-amber-700 block">Perbandingan Ukuran</span>
                        <strong class="font-display font-extrabold text-base text-slate-900">Sebesar ${data.fruit}</strong>
                    </div>
                    <div class="text-right text-xs">
                        <span class="block font-bold text-tosca-700">Panjang: ${data.size}</span>
                        <span class="block text-slate-500">Berat: ${data.weight}</span>
                    </div>
                </div>
                <p class="text-xs text-slate-700 leading-relaxed">${data.desc}</p>
            `;
        }

        function updateBabyGrowth(rangeKey) {
            const data = BABY_MILESTONES[rangeKey] || BABY_MILESTONES["0-3"];
            const card = document.getElementById('growth-display-card');
            if (!card) return;
            card.innerHTML = `
                <h4 class="font-display font-extrabold text-sm sm:text-base text-slate-900">${data.title}</h4>
                <p class="text-xs text-slate-700 leading-relaxed">${data.desc}</p>
            `;
        }
        function formatSecondsMMSS(sec) {
            const m = String(Math.floor(sec / 60)).padStart(2, '0');
            const s = String(sec % 60).padStart(2, '0');
            return `${m}:${s}`;
        }

        function generateImmunization() {
            const dobVal = document.getElementById('baby-dob').value;
            if (!validDate(dobVal)) {
                showToast("Pilih tanggal lahir si kecil terlebih dahulu.");
                return;
            }
            const dob = new Date(dobVal + 'T00:00:00');
            const schedule = [
                { age: "Usia 0 Bulan (Baru Lahir)", months: 0, vaccine: "HB-0 sebelum 24 jam. Polio tetes 1 saat lahir sampai usia 1 bulan" },
                { age: "Usia 1 Bulan", months: 1, vaccine: "BCG. Cek apakah polio tetes 1 sudah diberikan" },
                { age: "Usia 2 Bulan", months: 2, vaccine: "DPT-HB-Hib-IPV 1, Polio tetes 2, PCV 1 & Rotavirus 1" },
                { age: "Usia 3 Bulan", months: 3, vaccine: "DPT-HB-Hib-IPV 2, Polio tetes 3, PCV 2 & Rotavirus 2" },
                { age: "Usia 4 Bulan", months: 4, vaccine: "DPT-HB-Hib-IPV 3, Polio tetes 4 & Rotavirus 3" },
                { age: "Usia 9 Bulan", months: 9, vaccine: "Campak Rubela" },
                {age:"Usia 10 Bulan", months:10, vaccine:"JE khusus wilayah tertentu"},
                {age:"Usia 12 Bulan", months:12, vaccine:"PCV 3"},
                {age:"Usia 18 Bulan", months:18, vaccine:"Vaksin mengandung DPT (diutamakan pentavalen) dan Campak Rubela"}
            ];

            const container = document.getElementById('immunization-result');
            container.innerHTML = schedule.map(item => {
                const target = new Date(dob);
                target.setDate(1);target.setMonth(target.getMonth()+item.months);target.setDate(Math.min(dob.getDate(),new Date(target.getFullYear(),target.getMonth()+1,0).getDate()));
                const dateStr = target.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
                return `
                    <div class="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-col justify-between">
                        <div>
                            <span class="text-[10px] font-bold uppercase text-emerald-700">${item.age}</span>
                            <h4 class="font-bold text-sm text-slate-900 mt-0.5">${item.vaccine}</h4>
                        </div>
                        <p class="text-xs font-extrabold text-tosca-700 mt-2"><i class="fa-regular fa-calendar mr-1"></i>Target: ${dateStr}</p>
                    </div>
                `;
            }).join('');
            container.classList.remove('hidden');

save('imunisasi',{summary:dobVal+' · '+container.innerText.replace(/\s+/g,' ')})
}

// Only ephemeral indices go into browser history. No member data or URLs.
const portalBack=(()=>{
    const session=crypto.randomUUID?.()||String(Date.now());
    const stack=[];
    let pos=-1, floating, restoring=false;
    function display(){
        const header=document.getElementById('open-menu');
        if(!header||pos<0)return;
        const active=stack[pos].name!=='home';
        header.classList.toggle('is-back',active);
        header.setAttribute('aria-label',active?'Kembali':'Ke Beranda');
        header.onclick=active?back:()=>switchTab('home');
        floating.hidden=!active||scrollY<180;
    }
    function back(){
        if(pos>0)history.back();
        else switchTab('home');
    }
    function visit(name,detail=''){
        if(restoring||!document.getElementById('tab-'+name))return;
        if(pos<0){
            floating=document.createElement('button');
            floating.id='quick-back';floating.textContent='‹ Kembali';floating.onclick=back;
            document.getElementById('dashboard-view').append(floating);
            history.scrollRestoration='manual';
        }
        const prev=stack[pos];
        if(prev?.name===name&&prev.detail===detail)return;
        if(prev)prev.y=scrollY;
        stack.splice(++pos,Infinity,{name,detail,y:0});
        history[pos?'pushState':'replaceState']({session,pos},'');
        display();
    }
    addEventListener('scroll',display,{passive:true});
    addEventListener('popstate',e=>{
        if(e.state?.session!==session||!stack[e.state.pos])return;
        const prev=stack[pos],next=stack[e.state.pos];
        if(prev)prev.y=scrollY;
        const modal=document.querySelector('dialog[open]');
        if(prev.name!=='game'&&modal&&!modal.dispatchEvent(new Event('cancel',{cancelable:true}))){
            history.go(pos-e.state.pos);return;
        }
        if(modal&&(prev.name!=='game'||modal.dataset.game==='1'))modal.close();
        pos=e.state.pos;restoring=true;
        try{
            if(next.name==='game')next.detail();
            else if(prev.name!=='game'||next.name!=='children'){
                switchTab(next.name);
                if(next.name==='children')kids.resume(next.detail);
                if(['promil','pregnancy','nifas'].includes(next.name)){
                    const id={promil:'pm',pregnancy:'pg',nifas:'nf'}[next.name];
                    const nav=document.getElementById(id+'-nav');
                    document.getElementById('page-title').textContent={promil:'Ruang Promil',pregnancy:'Ruang Kehamilan',nifas:'Ruang Nifas & Menyusui'}[next.name];
                    if(next.detail!==''&&nav?.children[next.detail]?.getAttribute('aria-pressed')!=='true')nav?.children[next.detail]?.click();
                }
            }
        }finally{restoring=false;display()}
        requestAnimationFrame(()=>{if(next===stack[pos])scrollTo({top:next.y,behavior:'instant'})});
    });
    return {visit,game(fn,dialog){
        dialog.dataset.game='1';
        if(!restoring){
            stack[pos].y=scrollY;
            stack.splice(++pos,Infinity,{name:'game',detail:fn,y:scrollY});
            history.pushState({session,pos},'');
        }
        const entry=stack[pos];
        dialog.addEventListener('close',()=>{if(stack[pos]===entry)back()},{once:true});
    }};
})();
