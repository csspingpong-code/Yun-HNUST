const paths={
 history:'<path d="M3 5v5h5M3 10a9 9 0 1 1 1.93 8M12 7.5V12l3.4 2.1"/>',
 clock:'<circle cx="12" cy="12" r="9.4"/><path d="M12 6.5V12l3.8 2.4"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 school:'<path d="M3 20h18M5 20V9h14v11M3 9l9-6 9 6M8 12v5m4-5v5m4-5v5"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 010 6m3-9a8 8 0 010 12"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6l-6 6"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
 window:'<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
 map:'<path d="M2.5 5.6L9 3l6 2.5 6.5-2.4v15.4L15 21l-6-2.5-6.5 2.4zM9 3v15.4M15 5.5V21"/>',
 compass:'<circle cx="12" cy="12" r="9.1"/><path d="M16.6 7.4L13.7 13.7 7.4 16.6 10.3 10.3z"/>',
 settings:'<path d="M3 6h3m5 0h10M3 12h10m5 0h3M3 18h5m5 0h8"/><circle cx="8.5" cy="6" r="2.4"/><circle cx="15.5" cy="12" r="2.4"/><circle cx="10.5" cy="18" r="2.4"/>',
 journal:'<path d="M4.5 5.5A2.5 2.5 0 017 3h12.5v18H7a2.5 2.5 0 010-5h12.5M4.5 5.5v13M14 3v8l2-1.7 2 1.7V3M8 7h3"/>',
 camera:'<path d="M3.5 6.5H7l1.8-3h6.4l1.8 3h3.5A1.5 1.5 0 0122 8v10a2 2 0 01-2 2H4a2 2 0 01-2-2V8a1.5 1.5 0 011.5-1.5Z"/><circle cx="12" cy="13" r="4.2"/><path d="M18.6 9.4h.1"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',close:'<path d="M5.5 5.5l13 13m0-13l-13 13"/>',
 right:'<path d="M8.5 5l7 7-7 7"/>',left:'<path d="M15.5 5l-7 7 7 7"/>',arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
 pin:'<path d="M19.2 10C19.2 15.1 12 22 12 22S4.8 15.1 4.8 10a7.2 7.2 0 1114.4 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 locate:'<circle cx="12" cy="12" r="7"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/><circle cx="12" cy="12" r="1.8"/>',
 north:'<path d="M12 2l8 19-8-4-8 4 8-19Z"/>',
 bike:'<circle cx="5.5" cy="16.4" r="4"/><circle cx="18.7" cy="16.4" r="4"/><path d="M5.5 16.4l4.2-8.3H16l-4.4 8.3H5.5m6.1 0L8 5.1H6m12.7 11.3L15.1 4h3"/>',
 sun:'<circle cx="12" cy="12" r="4.6"/><path d="M12 1.5v3m0 15v3M1.5 12h3m15 0h3M4.6 4.6l2.1 2.1m10.6 10.6l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/>',
 moon:'<path d="M20.9 14.6A9.2 9.2 0 019.4 3.2a9.2 9.2 0 1011.5 11.4Z"/><path d="M16.7 3v5.8M13.8 6h5.8"/>',
 mist:'<path d="M4.4 11a3.7 3.7 0 01.9-7.3A6 6 0 0116.7 6a3 3 0 012.9 5M3 15h12m3 0h3M6 19h14M2 19h1"/>',
 rain:'<path d="M5.5 14a4.1 4.1 0 010-8.2A6.4 6.4 0 0117.6 7a3.5 3.5 0 01.5 7M9 13l-2 6m6-4-2 6m6-8-2 6"/>',
 snow:'<path d="M12 1.5v21m-9-16 18 11m-18 0 18-11M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1 0-4m14 9-4 1 0 4M3 14l4 1 0 4m14-9-4-1 0-4"/>',
 play:'<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="3"/>',
 check:'<path d="M4 12l5 5 11-11"/>',
 photo:'<rect x="3" y="3.5" width="18" height="17" rx="2"/><circle cx="8" cy="8.6" r="1.7"/><path d="M3 17l5-4 3.5 3 5.5-6 4 4"/>',
 down:'<path d="M4 16v4h16v-4M12 3v13m-5-5 5 5 5-5"/>',
 home:'<path d="M2 11L12 2l10 9M5 9v12h14V9M10 21v-7h4v7"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M8.8 9a3.2 3.2 0 016.4.4c0 2.9-3.2 2.3-3.2 5m0 2.5h.1"/>',
 medal:'<circle cx="12" cy="9" r="6"/><path d="M8 14l-1.6 7L12 18l5.6 3L16 14M9 9l2 2 4-4"/>',
 drone:'<path d="M6 6l12 12M6 18L18 6M9 5a4 4 0 10-4 4M15 5a4 4 0 104 4M5 15a4 4 0 104 4m6 0a4 4 0 104-4"/><circle cx="12" cy="12" r="2.9" fill="currentColor"/>',
 trash:'<path d="M4 7h16M9 4h6M6 7l1 14h10l1-14M10 11v6m4-6v6"/>',
 bus:'<rect x="5" y="3" width="14" height="16" rx="3"/><path d="M5 12h14M8 16h1m6 0h1M8 19v2m8-2v2M5 6h14"/>',
 eye:'<path d="M2 12S6 5 12 5s10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3.2"/>'
};
export const icon=(name,size=20)=>'<svg class="ico" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||'')+'</svg>';
export const $=id=>document.getElementById(id);
export const btn=(action,key,title,cl='circle',size=20)=>'<button type="button" data-act="'+action+'" class="'+cl+'" title="'+title+'" aria-label="'+title+'">'+icon(key,size)+'</button>';
export const keyCap=(k,name='')=>'<span class="keystroke"><kbd>'+k+'</kbd>'+name+'</span>';
export const safe=t=>String(t).replace(/[<>&"]/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[m]));
export const weatherIcon=(n,h)=>n===0?(h<6||h>=18.85?'moon':'sun'):['sun','mist','rain','snow'][n];

