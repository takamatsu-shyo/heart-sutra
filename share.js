/* 結果の共有と画像保存。三つのゲームで共通に使う。
   Share.bar()  … ボタンの HTML
   Share.set({draw(ctx,W,H), text, file, url}) … いま見えている結果を登録する(絵は押したときに描く) */
const Share=(()=>{
  const W=1080,H=1350,SERIF='"Yuji Syuku","Shippori Mincho","Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif',
    SANS='"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif',native=!!navigator.share;
  let R=null;
  const css=document.createElement('style');
  css.textContent='.sharebar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.sharebar button{min-height:44px}.sharebar span{flex-basis:100%;font-size:14px}.sharebar span:empty{display:none}';
  document.head.append(css);
  const bar=(cls='')=>`<div class="sharebar"><button class="${cls}" data-share="go">${native?'共有する':'Xに投稿'}</button><button class="${cls}" data-share="save">画像を保存</button><span role="status"></span></div>`;
  const font=(px,serif=true,w=serif?400:500)=>`${w} ${px}px ${serif?SERIF:SANS}`;
  /* 幅に収まるように折り返す。行頭に来てはいけない字は前の行へ送る */
  const wrap=(c,t,w)=>{const o=[];let l='';for(const ch of t){if(l&&c.measureText(l+ch).width>w&&!/[、。」』)）っゃゅょー]/.test(ch)){o.push(l);l=''}l+=ch}if(l)o.push(l);return o};
  const text=(c,t,x,y,w,lh)=>{for(const l of wrap(c,t,w)){c.fillText(l,x,y);y+=lh}return y};
  /* 枠いっぱいに切り抜いて描く */
  const cover=(c,im,x,y,w,h)=>{const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,k=Math.max(w/iw,h/ih),sw=w/k,sh=h/k;c.drawImage(im,(iw-sw)/2,(ih-sh)/2,sw,sh,x,y,w,h)};
  const foot=(c,name,color)=>{c.fillStyle=color;c.textAlign='left';c.font=font(30);c.fillText(name,60,H-46);c.textAlign='right';c.font=font(26,false);c.fillText('#にわか仏教ゲーム',W-60,H-46);c.textAlign='left'};
  const set=r=>{R=r;try{document.fonts.load(font(40),r.text+(r.glyphs||''));document.fonts.load(font(26,false),r.text+(r.glyphs||''))}catch(e){}};
  /* toBlob は端末の手すきを待って遅れることがあり、共有は押した直後でないと拒まれる。その場で作りきる */
  const make=()=>new Promise((ok,ng)=>{const v=document.createElement('canvas');v.width=W;v.height=H;const c=v.getContext('2d');c.textBaseline='alphabetic';R.draw(c,W,H);try{const s=atob(v.toDataURL('image/png').split(',')[1]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);ok(new File([u],R.file+'.png',{type:'image/png'}))}catch(e){ng(e)}});
  const save=f=>{const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
  document.addEventListener('click',async ev=>{
    const b=ev.target.closest?.('[data-share]');if(!b||!R)return;
    const say=t=>{const s=b.parentNode.querySelector('span');if(s)s.textContent=t},url=R.url||location.href.split('#')[0],msg=R.text+'\n#にわか仏教ゲーム';say('');
    try{
      if(b.dataset.share=='save'){save(await make());say('画像を保存しました。');return}
      if(!native){const w=window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent(msg)+'&url='+encodeURIComponent(url),'_blank','noopener');say('画像も添えるときは「画像を保存」から。');return}
      const f=await make(),d={files:[f],text:msg+'\n'+url};
      await navigator.share(navigator.canShare?.(d)?d:{text:msg,url});
    }catch(e){if(e.name!='AbortError')say('うまくいきませんでした。画面のスクリーンショットをお使いください。')}
  });
  return{bar,set,font,wrap,text,cover,foot};
})();
