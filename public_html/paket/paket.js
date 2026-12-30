const boxes = document.querySelectorAll('.items input');
boxes.forEach(box => box.addEventListener('change', () => {
  document.querySelector('output').textContent =
    document.querySelectorAll('.items input:checked').length + ' dari 4 siap';
}));
const tabs = document.querySelectorAll('.tabs button');
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(button => button.setAttribute('aria-pressed', String(button === tab)));
  document.querySelectorAll('.panel').forEach(panel => panel.hidden = panel.id !== tab.dataset.id);
}));
/* Meta Pixel is limited to the public page after consent.
     No purchase, clinical or product-specific event payloads. Checkout tracking remains in Scalev. */
  (function(){
    var key='bc_lp_tracking_v1',panel=document.getElementById('cookie-panel'),started=false,choice;
    function loadPixel(){
      if(started||window.fbq)return;started=true;
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('set','autoConfig',false,'1365022305707764');
      fbq('init','1365022305707764');
      fbq('track','PageView');
    }
    function setChoice(value){
      choice=value;try{localStorage.setItem(key,value)}catch(e){}
      panel.hidden=true;
      if(value==='yes'){if(started&&window.fbq){window.fbq('consent','grant')}else loadPixel()}
      else if(started&&window.fbq)window.fbq('consent','revoke');
    }
    document.getElementById('cookie-settings').addEventListener('click',function(){panel.hidden=false;document.getElementById('cookie-no').focus()});
    document.getElementById('cookie-no').addEventListener('click',function(){setChoice('no')});
    document.getElementById('cookie-yes').addEventListener('click',function(){setChoice('yes')});
    try{choice=localStorage.getItem(key)}catch(e){}
    if(choice==='yes'){loadPixel()}else if(choice!=='no'){panel.hidden=false}
  })();
