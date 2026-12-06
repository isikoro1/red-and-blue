export function validateFeedback(b) {
 if(!b||typeof b!=='object'||Array.isArray(b))return null;
 const {id,rating,category,comment,mode,difficulty,outcome,version}=b;
 if(typeof id!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id))return null;
 if(rating!==null&&(!Number.isInteger(rating)||rating<1||rating>5))return null;
 if(!['general','request','balance','ui','bug'].includes(category)||typeof comment!=='string'||Array.from(comment).length>1000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(comment)||(!rating&&!comment.trim()))return null;
 if(!['humanity','campaign','general'].includes(mode)||!['survived','lost','cleared','withdrawn','general'].includes(outcome))return null;
 if(mode==='campaign'?![3,5,8,0,-1].includes(difficulty):difficulty!==null)return null;
 if(typeof version!=='string'||!/^\d{1,3}\.\d{1,3}(?:\.\d{1,3})?$/.test(version))return null;
 return {id,rating,category,comment:comment.trim(),mode,difficulty,outcome,version};
}
