import {config,metadata} from "../src/oauth.mjs";
export default function handler(req,res){if(req.method!=="GET"){res.status(405).end();return;}try{res.status(200).json(metadata(config()));}catch{res.status(503).end();}}
