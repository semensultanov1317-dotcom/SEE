const {send,sameOrigin,hasSession,cookie}=require('../lib/server');
module.exports=(req,res)=>{if(!sameOrigin(req))return send(res,403,{error:'Недійсний запит.'});if(req.method==='GET')return send(res,200,{authenticated:hasSession(req)});if(req.method==='DELETE'){res.setHeader('Set-Cookie',cookie('',0));return send(res,200,{ok:true});}return send(res,405,{error:'Method not allowed'});};
