import {canEditForge} from '../identity-v1/profile-ui.mjs'
import {isAdminSession,connectAdminSession,clearSession,publishForgeCard} from './session.mjs'

window.addEventListener('td-firebase-profile-change',()=>{if(!canEditForge())clearSession()})

export async function authorize(){
 if(!canEditForge())throw Error('Entre com a conta administradora da Forja.')
 await connectAdminSession()
 if(!canEditForge()){clearSession();throw Error('Sessão encerrada.')}
}
export async function sendToLibrary(draft,card){
 if(!canEditForge())throw Error('Acesso restrito ao administrador.')
 if(!isAdminSession())throw Error('Use “Autorizar Biblioteca” acima. Rascunho preservado.')
 return publishForgeCard(draft,card,{approved:true})
}
