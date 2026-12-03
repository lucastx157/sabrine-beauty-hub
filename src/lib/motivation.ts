/** Uma mensagem de motivação diferente para cada dia da agenda (muda conforme a data). */
const MESSAGES = [
  "Hoje é um ótimo dia para cuidar de quem cuida de tudo: você.",
  "Seu olhar conta a sua história. Deixe ele contar a melhor versão dela.",
  "Autoestima não é vaidade. É respeito por quem você é.",
  "Você não precisa mudar quem é. Só realçar o que já é lindo.",
  "Cada detalhe em você merece atenção. Inclusive hoje.",
  "Mulher que se cuida inspira outras a se cuidarem também.",
  "Reserve um tempo para você. O mundo pode esperar uma hora.",
  "A sua beleza não depende da opinião de ninguém. Mas um bom design ajuda a lembrar disso.",
  "Acordar e se reconhecer no espelho é um presente. Dê esse presente a você.",
  "Confiança começa no olhar. Comece pelo seu.",
  "Você merece se sentir pronta sem precisar de maquiagem.",
  "Pequenos cuidados, grandes mudanças. É assim que a transformação acontece.",
  "Hoje é dia de se escolher em primeiro lugar.",
  "A mulher que você quer ser já está aí. Só falta se enxergar.",
  "Cuidar de si não é luxo. É necessidade.",
  "Seu sorriso combina com uma sobrancelha bem feita.",
  "Quem se valoriza é valorizada. Comece hoje.",
  "Você é mais forte do que imagina e mais linda do que percebe.",
  "Um novo olhar muda a forma como o mundo te vê e como você se vê.",
  "Dê a você o mesmo carinho que você dá para todo mundo.",
  "Naturalidade é a maior sofisticação.",
  "Seja a sua prioridade, nem que seja por um horário na agenda.",
  "Beleza de verdade é se sentir bem na própria pele.",
  "Hoje é um bom dia para recomeçar, e para se sentir bonita fazendo isso.",
  "Você merece acordar já se sentindo linda.",
  "Quando você se cuida, tudo ao redor floresce junto.",
  "Seu tempo é precioso. Invista uma parte dele em você.",
  "Olhar marcante, mulher confiante.",
  "A melhor versão de você começa com uma decisão. Que tal hoje?",
  "Você não precisa de motivo para se cuidar. Você é o motivo.",
  "Transformação começa quando você decide que merece.",
];

export function motivationFor(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const start = Date.UTC(y!, 0, 0);
  const dayOfYear = Math.floor((Date.UTC(y!, m! - 1, d!) - start) / 86_400_000);
  return MESSAGES[dayOfYear % MESSAGES.length]!;
}
