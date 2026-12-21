# DEV-HUB-VERCEL-003

Thiago autorizou ajuste externo apenas no Hub isolado, com OAuth obrigatorio, sem dados, credenciais reais ou custos. Base 8297d873bb08c8abd3da83ba8eb0c3131f005340.

## Resultado

{"commit":"8297d873bb08c8abd3da83ba8eb0c3131f005340","ci":"https://github.com/lordsaruman/tharis-doom-manager/actions/runs/50685339032","preview":"dpl_6CuSXnpY5tsd6Xkue12UwfGjhf5y","alias":"tharis-doom-hub-staging-thilord10-1225.vercel.app","result":"External discovery 200, missing/invalid bearer 401, invalid origin 403, oversized 413. No real credentials or data."}

Excecao somente no alias do Preview. SSO do projeto preservado, URL imutavel 401. Revogar excecao antes de reutilizar alias para outro ambiente. Recurso e challenge coerentes, tharis.read, no-store em 401 e 403. Auth0 OIDC 200, issuer e JWKS conferidos, S256 anunciado. Corpo de 65537 bytes recusado. Sem teste positivo de login, leitura, revogacao ou instalacao ChatGPT. CI da base, sem mudancas de codigo. Reserva liberada.
