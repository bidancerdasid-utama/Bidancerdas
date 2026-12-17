const wellness=(()=>{
    const today=()=>dateKey(new Date());
    const date=s=>new Date(s+'T12:00:00');
    const fmt=(s,opts={day:'numeric',month:'short'})=>date(s).toLocaleDateString('id-ID',opts);
    const long=s=>fmt(s,{day:'numeric',month:'long',year:'numeric'});
    function box(parent,cls='pm-card',title){
        const n=node('div','',cls);
        if(title)n.append(node('h3',title));
        parent.append(n);
        return n;
    }
    function button(parent,title,fn,cls=''){
        const b=node('button',title,cls);
        b.type='button';b.onclick=fn;parent.append(b);return b;
    }
    function line(parent,title,value){
        const r=box(parent,'pm-line');
        r.append(node('span',title),node('strong',value));
        return r;
    }
    function bar(parent,x,total){
        const p=node('progress','');
        p.max=total||1;p.value=x;p.setAttribute('aria-label',x+' dari '+total);
        parent.append(p);
    }
    const colors=['#087c76','#dd658a','#527db9','#d59031','#8060aa','#477d42'];
    function metric(parent,label,number,hint,icon){
        const tile=box(parent,'well-metric');
        const title=node('span',label);
        title.prepend(node('i','','fa-solid fa-'+icon));
        tile.append(title,node('strong',number),node('small',hint));
    }
    function donut(parent,amount,caption,fill){
        const dial=box(parent,'well-donut');
        dial.style.background=fill;
        const inside=box(dial,'well-core');
        inside.append(node('strong',amount),node('small',caption));
    }
    function chart(parent,days,values,unit){
        const nums=values.filter(Number.isFinite);
        if(!nums.length){
            parent.append(node('p','Belum ada pengukuran pada rentang ini.','pm-hint'));
            return;
        }
        const min=Math.min(...nums),max=Math.max(...nums);
        const padding=unit==='°C'?0.1:0.5;
        const plot=box(parent,'pm-chart well-chart');
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        const width=Math.min(900,Math.max(480,days.length*18+90));
        svg.setAttribute('viewBox','0 0 '+width+' 205');
        svg.style.minWidth=Math.min(width,days.length>45?800:460)+'px';
        plot.append(svg);
        const tip=node('p','','well-tip');tip.setAttribute('aria-live','polite');parent.append(tip);
        function shape(tag,attrs,text=''){
            const part=document.createElementNS(svg.namespaceURI,tag);
            for(const [key,value] of Object.entries(attrs))part.setAttribute(key,value);
            part.textContent=text;svg.append(part);return part;
        }
        for(let i=0;i<5;i++){
            const y=18+i*38;
            shape('line',{x1:52,x2:width-12,y1:y,y2:y,stroke:'#daebe9'});
            shape('text',{x:2,y:y+4,fill:'#47637b','font-size':12},(max+padding-i*(max-min+2*padding)/4).toFixed(2));
        }
        let prev;
        days.forEach((s,i)=>{
            const x=60+(width-90)*i/Math.max(1,days.length-1),v=values[i];
            if(i===days.length-1||(days.length-1-i>=Math.ceil(days.length*65/width)&&i%Math.ceil(days.length*65/width)===0))
                shape('text',{x,y:194,fill:'#395970','font-size':12,'text-anchor':'middle'},fmt(s));
            if(!Number.isFinite(v)){prev=null;return}
            const y=18+152*(max+padding-v)/(max-min+2*padding);
            if(prev)shape('line',{x1:prev.x,y1:prev.y,x2:x,y2:y,stroke:colors[0],'stroke-width':3});
            const label=long(s)+' · '+v+' '+unit;
            const dot=shape('circle',{cx:x,cy:y,r:6,fill:colors[1],stroke:'white','stroke-width':2,tabindex:0,'aria-label':label});
            dot.onclick=dot.onfocus=dot.onmouseenter=()=>tip.textContent=label;
            dot.onclick();prev={x,y};
        });
        const scale=node('small','','well-scale');parent.append(scale);
        scale.textContent='Minimum '+min+' '+unit+' · Maksimum '+max+' '+unit;
        requestAnimationFrame(()=>plot.scrollLeft=plot.scrollWidth);
    }
    return {today,date,fmt,long,box,button,line,bar,colors,metric,donut,chart};
})();
