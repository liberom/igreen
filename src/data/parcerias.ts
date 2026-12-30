/**
 * Conteúdo compartilhado do núcleo institucional (parcerias).
 * Fonte única do FAQ institucional — usado pela landing (prévia) e pela página de FAQ.
 */

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqGroup {
  title: string;
  items: FaqItem[];
}

export const parceriasFaqGroups: FaqGroup[] = [
  {
    title: 'A. Sobre o benefício',
    items: [
      {
        q: 'O que é a proposta de parceria institucional?',
        a: 'É uma forma de aproximar instituições e seus membros de soluções de economia em energia. O modelo é definido em conjunto de acordo com o público, a elegibilidade e as regras do programa.',
      },
      {
        q: 'Quem pode se beneficiar?',
        a: 'A organização, quando possuir unidade consumidora elegível, e seus membros que atendam às condições vigentes. Cada unidade deve ser avaliada individualmente; a parceria não garante descontos automáticos.',
      },
      {
        q: 'A organização precisa ser cliente da iGreen para divulgar?',
        a: 'Não. A instituição pode divulgar a oportunidade sem contratar o serviço. Para participar como cliente indicador, deve ser cliente elegível de uma solução iGreen, não necessariamente de energia, e usar seu link oficial de indicação. A atuação licenciada tem regras próprias.',
      },
      {
        q: 'A instituição precisa se tornar licenciada?',
        a: 'Não. Licenciamento é uma modalidade específica, opcional e contratual, distinta da simples divulgação e da adesão como cliente.',
      },
      {
        q: 'É necessário instalar placas solares ou realizar obras?',
        a: 'Na modalidade de energia por assinatura, não é necessário instalar placas no imóvel. Outras soluções de geração própria têm condições diferentes.',
      },
      {
        q: 'Qual desconto os membros podem obter?',
        a: 'O percentual depende da unidade consumidora, do perfil e das condições comerciais e de disponibilidade. A oferta é validada individualmente; a economia deve ser calculada sobre a base elegível, não presumida sobre toda a fatura. Consulte a página de energia por assinatura.',
      },
      {
        q: 'O fornecimento ou a distribuidora de energia muda?',
        a: 'Na geração compartilhada, a distribuidora continua responsável pelo fornecimento e pela rede. A adesão, a compensação de créditos e o faturamento seguem as condições aplicáveis. O FAQ geral explica o funcionamento das cobranças.',
      },
    ],
  },
  {
    title: 'B. Sobre a operação',
    items: [
      {
        q: 'Quem fará o atendimento dos interessados?',
        a: 'Vinícius, licenciado autorizado, fará o atendimento comercial, orientará o cadastro e encaminhará as demandas aos canais apropriados. A iGreen e a distribuidora mantêm suas respectivas responsabilidades.',
      },
      {
        q: 'O que a entidade precisará fazer?',
        a: 'Definir um ponto focal, aprovar a forma de colaboração e divulgar os materiais pelos canais que considerar adequados. A frequência, os canais e o acompanhamento são combinados previamente.',
      },
      {
        q: 'É preciso repassar a lista de membros ou suas contas de luz?',
        a: 'Não para o modelo proposto. A entidade divulga o benefício, e os interessados podem procurar voluntariamente o licenciado ou acessar o autocadastro oficial. Não é necessário enviar listas de associados ao site de Vinícius.',
      },
      {
        q: 'Como os membros fazem a adesão?',
        a: 'Por atendimento orientado ou pelo link oficial correspondente à parceria. Caso a participação da entidade como cliente indicador e o uso institucional do link sejam autorizados, o link oficial de indicação correspondente será usado; a plataforma identifica a indicação. Na plataforma da iGreen, o interessado verifica as condições, fornece os dados exigidos no ambiente correspondente e conclui os passos disponíveis.',
      },
      {
        q: 'É possível iniciar com um piloto?',
        a: 'Sim, como proposta a negociar: uma divulgação inicial para um público delimitado, seguida de avaliação para decidir sobre expansão. O formato e os critérios devem ser combinados.',
      },
      {
        q: 'Como os resultados serão acompanhados?',
        a: 'O formato de acompanhamento será definido na implantação, de acordo com os relatórios autorizados e disponíveis. Não serão exigidas listas nominais de membros para a simples divulgação.',
      },
    ],
  },
  {
    title: 'C. Sobre retorno financeiro',
    items: [
      {
        q: 'A parceria pode gerar receita para a instituição?',
        a: 'Há possibilidade a avaliar de retorno por indicações se a organização também for cliente elegível e autorizada a participar do programa de indicação nesse contexto, conforme regulamento vigente. Não se presume a aprovação para pessoas jurídicas ou divulgação institucional. Clientes das soluções iGreen podem indicar Conexão Green, Conexão Telecom e Conexão Seguros, independentemente da solução que contrataram. A simples divulgação sem participação no programa não gera cashback. Não há promessa de ganho.',
      },
      {
        q: 'Qual é a diferença entre cashback e comissão?',
        a: 'Cashback é o benefício previsto para clientes indicadores elegíveis, vinculado ao bônus recorrente gerado para o licenciado responsável pelo cadastro. A divisão é feita automaticamente pelo sistema da iGreen. Comissão é a remuneração do licenciado, sujeita às regras da licença, ativação e saque. São modalidades distintas; não representam duas remunerações integrais acumuláveis pela entidade.',
      },
      {
        q: 'Existe garantia de retorno mensal?',
        a: 'Não. Os valores dependem dos clientes elegíveis, da base de cálculo, das condições vigentes, dos pagamentos e demais critérios. O retorno pode variar ou não ocorrer.',
      },
      {
        q: 'Quem pode receber cashback ou comissões?',
        a: 'O beneficiário precisa estar enquadrado na modalidade correspondente e conforme as regras do programa. A elegibilidade de associações e sindicatos como PJ indicadora e o uso institucional dos links não foram expressamente confirmados; devem ser avaliados antes de formalizar essa modalidade. Não há promessa de remuneração para PJ.',
      },
      {
        q: 'Uma organização pode apenas divulgar, sem obter retorno financeiro?',
        a: 'Sim. Essa modalidade é suficiente para disponibilizar o benefício aos membros sem adesão obrigatória ao programa de indicação ou licença.',
      },
      {
        q: 'A entidade precisa indicar somente a solução que contratou?',
        a: 'Não. Segundo o material de apoio da iGreen, clientes de qualquer solução têm acesso a links de indicação de Conexão Green, Conexão Telecom e Conexão Seguros. Cada produto possui regras próprias de remuneração. A divulgação de outros produtos pode ser negociada após a implantação da parceria inicial.',
      },
      {
        q: 'Como o sistema identifica a indicação e calcula o retorno?',
        a: 'O cliente utiliza seu link oficial de indicação ou, na modalidade de licenciamento, o link oficial vinculado ao licenciado autorizado. O sistema iGreen identifica o vínculo e realiza automaticamente a divisão prevista nas regras do programa cliente indicador. A disponibilidade e o recebimento dos valores seguem as condições da modalidade aplicável.',
      },
      {
        q: 'Os procedimentos de recebimento são iguais para clientes e licenciados?',
        a: 'Não se deve presumir que sejam iguais. O licenciado está sujeito às regras de ativação, frequência de saque e apresentação de nota fiscal. O material consultado informa que clientes podem consultar indicações no Portal do Cliente ou iGreen Club e que há resgate no app, mas as condições específicas para PJ, destino do resgate, excedentes, limites e obrigações fiscais ainda não estão confirmadas. Por isso, serão esclarecidas na avaliação da parceria, sem assegurar pagamento em dinheiro.',
      },
    ],
  },
  {
    title: 'D. Sobre formalização e segurança',
    items: [
      {
        q: 'Quais compromissos são assumidos pela instituição?',
        a: 'O escopo da divulgação, a autorização de uso de marca, a modalidade financeira, eventuais restrições e os procedimentos de acompanhamento devem ser acordados antes do início. Não se presume exclusividade, meta mínima ou gratuidade de qualquer modalidade além do que foi confirmado.',
      },
      {
        q: 'Com quem devo conversar para avaliar a proposta?',
        a: 'Com Vinícius Líbero Moreira, licenciado autorizado iGreen Energy (ID 197608), pelo WhatsApp ou e-mail informado nesta página. Uma reunião permitirá compreender a instituição e definir os próximos passos.',
      },
    ],
  },
];

/** Prévia da landing: 4 perguntas-chave (referências diretas ao conteúdo acima). */
export const parceriasFaqPreview: FaqGroup[] = [
  {
    title: 'Perguntas frequentes',
    items: [
      parceriasFaqGroups[0].items[0],
      parceriasFaqGroups[0].items[2],
      parceriasFaqGroups[0].items[3],
      parceriasFaqGroups[2].items[0],
    ],
  },
];

/** Total de perguntas publicadas no FAQ institucional. */
export const parceriasFaqCount = parceriasFaqGroups.reduce(
  (total, group) => total + group.items.length,
  0,
);
