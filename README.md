# Escola Inteligente

O **Escola Inteligente** é uma iniciativa sem fins lucrativos que usa inteligência artificial e tecnologia para apoiar a gestão pedagógica e administrativa de escolas públicas brasileiras. Seu objetivo é transformar dados educacionais em ações rápidas e contextualizadas, ajudando equipes escolares a acompanhar a trajetória de cada estudante e a fortalecer a aprendizagem.

## Propósito

Escolas públicas lidam diariamente com informações dispersas sobre frequência, avaliações, atividades, documentos e comunicação com as famílias. O Escola Inteligente reúne esses dados em uma experiência simples, responsiva e pensada para o contexto escolar brasileiro.

## O que a plataforma oferece

- Perfis individuais de estudantes com foto, notas, frequência, alertas pedagógicos e histórico.
- Visão por turma, série e disciplina para identificar necessidades de apoio e acompanhar resultados.
- Lançamento de notas, faltas, atividades, provas e trabalhos.
- Registro e organização de documentos escolares, incluindo importação e exportação.
- Portais de professores, famílias e administração escolar com acessos adequados a cada papel.
- Agenda e calendário para aulas, avaliações, reuniões e eventos da escola.
- Relatórios pedagógicos e administrativos para apoiar decisões baseadas em dados.
- Interface responsiva, preparada para computador e dispositivos Android.

## Princípios

- **Educação pública em primeiro lugar:** tecnologia a serviço da permanência, da aprendizagem e da equidade.
- **Dados com contexto:** indicadores devem apoiar professores e gestores, nunca rotular estudantes.
- **Privacidade e segurança:** dados de crianças e adolescentes exigem controle de acesso, rastreabilidade e cuidado com a LGPD.
- **Simplicidade no uso:** a escola deve ganhar tempo, não burocracia.

## Desenvolvimento local

O frontend de demonstração pode ser servido localmente a partir da pasta `dist`.

```powershell
python -m http.server 4173 --directory dist
```

O backend usa Cloudflare D1 para testes locais:

```powershell
cd backend
npm install
npm run db:migrate:local
npm run dev
```

## Status

O projeto está em fase de testes. Antes de qualquer uso com dados reais, é necessário concluir a integração das telas com a API, revisar permissões por cargo, validar backups e executar a avaliação de privacidade e segurança adequada à LGPD.

Os nomes e registros presentes na demonstração são exemplos fictícios e não devem ser tratados como dados escolares reais.

## Licença

Este projeto é distribuído sob a [licença MIT](LICENSE).

## Contribuições

Contribuições são bem-vindas. Ao propor melhorias, priorize acessibilidade, privacidade, uso em dispositivos de baixo custo e a realidade das redes públicas brasileiras.
