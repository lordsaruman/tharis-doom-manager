# TRANSPORT-001 — integração offline

11 de dezembro de 2026. Base 38103dc43458d98eeb6a4f97a4f8117052d24d8f. Windows, Node v26.14.0.

`node --test --test-concurrency=1 --test-reporter=tap transport.test.mjs review.test.mjs`

13 aprovados, zero falhas, cancelamentos ou pulos. Código de saída 0. Execução com fixtures e leitores simulados, sem rede real do módulo, modelo ou agendamento. Revisão independente da integração pendente.

Os sete testes originais foram preservados. O teste documental de rejeição pelo código anterior deu lugar a uma regressão sobre reserva na própria branch e exigência de SHA na branch alternativa. Os outros cinco casos exercitam a implementação integrada.

## SHA-256 dos arquivos testados

```
421a49a58497ea2f36f4a36a03e1f17a500b3e0fb1ba5b3b8877870cd53c20f8  core.mjs
d3155a3d7962ceea5d1a69f079f60d951ad51070c2bee7ed549bda9fcb2bae49  github.mjs
c38b82e600f97081171e775afe514d28ecad41852269cb2850e2d62d5ea045b7  review.test.mjs
5a07d720044b65852400e919086e58deba753234c0bfde7bd1e0b02dbde9e8cc  transport.mjs
5f69f0de9c4c9cb55cc3d880ebdd9a4276f698b5f3476384f575b106dae77de8  transport.test.mjs
```

[Saída TAP da execução](INTEGRATION.tap)
