  // Review is optional, after a completed run, or explicitly from settings.
  function completedReviewContext(){
    if(debug||!HUMANITY_SERVER_ENABLED||!state.result||!completed()||!state.result.detailsShown)return null;
    return {mode:mode===1?'humanity':'campaign',difficulty:mode===1?null:mode,outcome:state.result.surrendered?'withdrawn':!state.result.alive?'lost':mode===1?'survived':'cleared'};
  }
  const REVIEW_COOLDOWN_KEY='rb-review-next-at-v3';
  const reviewTestEnvironment=()=>location.hostname==='red-and-blue-test.isikoro.dev'||['localhost','127.0.0.1'].includes(location.hostname);
  function reviewCoolingDown(){
    if(reviewTestEnvironment())return false;
    try{return Date.now()<Number(localStorage.getItem(REVIEW_COOLDOWN_KEY)||0);}catch{return false;}
  }
  function recordReviewCooldown(days){
    if(reviewTestEnvironment())return;
    try{localStorage.setItem(REVIEW_COOLDOWN_KEY,String(Date.now()+days*86400000));}catch{}
  }
  function maybeRequestReview(context,continuation=()=>{}){
    if(!context||$('#playerReviewLayer')){continuation();return false;}
    if(reviewCoolingDown()){continuation();return false;}
    if(!showPlayerReview(context,continuation)){continuation();return false;}
    return true;
  }
  function showPlayerReview(context=null,continuation=()=>{}){
    if($('#playerReviewLayer'))return false;
    const parent=$('#modal'),frame=$('#frame'),oldParent=parent.inert,oldFrame=frame.inert,opener=document.activeElement;
    const automatic=!!context;
    context=context||{mode:'general',difficulty:null,outcome:'general'};
    const layer=document.createElement('dialog');layer.id='playerReviewLayer';layer.className='player-review-dialog';layer.setAttribute('aria-labelledby','reviewHeading');
    layer.innerHTML='<h3 id="reviewHeading">プレイしてみて、いかがでしたか？</h3><p>今後の改善のため、感想をお聞かせください。回答は任意・非公開です。</p><fieldset class="review-rating"><legend>5段階評価（任意）</legend>'+[1,2,3,4,5].map(n=>'<label><input type="radio" name="reviewRating" value="'+n+'"><span aria-hidden="true">★</span><span class="review-sr">'+n+' / 5</span></label>').join('')+'</fieldset><p class="review-scale">不満だった ／ とても面白かった</p><label for="reviewCategory">ご意見の種類</label><select id="reviewCategory"><option value="general">感想・その他</option><option value="request">改善要望</option><option value="balance">ゲームバランス</option><option value="ui">操作性・画面</option><option value="bug">不具合</option></select><label for="reviewComment">自由記入（任意）</label><textarea id="reviewComment" rows="4" placeholder="良かった点、気になった点、追加してほしい機能など"></textarea><p id="reviewCount" class="muted">0 / 1000</p><p class="muted">個人情報・連絡先は記入しないでください。</p><p id="reviewStatus" role="status"></p><div class="modal-actions"><button id="reviewSkip" class="ghost">スキップ</button><button id="reviewSubmit" class="observe-btn" disabled>送信する</button></div>';
    document.body.append(layer);parent.inert=true;frame.inert=true;
    try{layer.showModal();}catch{layer.remove();parent.inert=oldParent;frame.inert=oldFrame;return false;}
    const input=$('#reviewComment',layer),submit=$('#reviewSubmit',layer),status=$('#reviewStatus',layer),skip=$('#reviewSkip',layer);
    const id=crypto.randomUUID();let busy=false,closed=false,submitted=false,failed=false;
    const close=()=>{if(busy||closed)return;closed=true;if(automatic&&!submitted&&!failed)recordReviewCooldown(1);layer.close();layer.remove();parent.inert=oldParent;frame.inert=oldFrame;opener?.focus();continuation();};
    const rating=()=>Number(layer.querySelector('input[name="reviewRating"]:checked')?.value)||null;
    const update=()=>{input.value=Array.from(input.value).slice(0,1000).join('');$('#reviewCount',layer).textContent=Array.from(input.value).length+' / 1000';submit.disabled=busy||(!rating()&&!input.value.trim());layer.querySelectorAll('.review-rating label').forEach((label,i)=>label.classList.toggle('selected',i<(rating()||0)));};
    layer.addEventListener('change',update);input.addEventListener('input',update);skip.onclick=close;layer.addEventListener('cancel',e=>{e.preventDefault();close();});
    submit.onclick=async()=>{if(busy||(!rating()&&!input.value.trim()))return;busy=true;update();skip.disabled=true;const controls=layer.querySelectorAll('input,select,textarea');controls.forEach(x=>x.disabled=true);status.textContent='送信中…';try{
      await humanityRequest('session',{});
      await humanityRequest('feedback',{id,rating:rating(),category:$('#reviewCategory',layer).value,comment:input.value.trim(),...context,version:document.querySelector('.release-version').textContent.trim().replace(/^v/,'')});
      submitted=true;if(automatic)recordReviewCooldown(3);status.textContent='ご協力ありがとうございます。';busy=false;skip.disabled=false;skip.textContent='閉じる';submit.disabled=true;submit.onclick=null;
    }catch{failed=true;status.textContent='送信できませんでした。もう一度お試しいただくか、スキップしてください。';busy=false;skip.disabled=false;controls.forEach(x=>x.disabled=false);update();}};
    skip.focus();
    return true;
  }
