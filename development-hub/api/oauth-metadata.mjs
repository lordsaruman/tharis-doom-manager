import {checkRequest} from "../src/http-policy.mjs";
import {config,metadata} from "../src/oauth.mjs";
export default function handler(req,res){
 const status=checkRequest(req,res);if(status)return res.status(status).end();
 if(req.method!=="GET"){res.status(405).end();return;}try{res.status(200).json(metadata(config()));}catch{res.status(503).end();}}
