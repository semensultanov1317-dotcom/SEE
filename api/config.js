const {send}=require('../lib/server');
module.exports=(req,res)=>{if(req.method!=='GET')return send(res,405,{error:'Method not allowed'});const key=process.env.TURNSTILE_SITE_KEY;if(!key)return send(res,503,{error:'Замовлення ще не налаштовані. Спробуйте пізніше.'});return send(res,200,{turnstileSiteKey:key});};
