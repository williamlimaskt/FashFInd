import type { TrendTopic } from "@workspace/db";
import { insightOutputSchema, type InsightOutput } from "../schemas/insightSchema.js";

interface GenerateParams {
  trend: TrendTopic;
  segment: string;
  region: string;
}

export async function generateInsight(params: GenerateParams): Promise<InsightOutput> {
  const { trend, segment, region } = params;

  if (process.env.OPENAI_API_KEY) {
    try {
      return await generateWithAI(params);
    } catch (err) {
      console.warn("IA indisponível, usando fallback local:", err);
    }
  }

  return generateWithFallback(trend, segment, region);
}

async function generateWithAI(params: GenerateParams): Promise<InsightOutput> {
  const { trend, segment, region } = params;
  const prompt = buildPrompt(trend, segment, region);

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `Você é um analista de tendências de moda brasileira. Responda SEMPRE em JSON válido, sem markdown, sem texto extra. Siga exatamente o schema fornecido. PROIBIDO: recomendar quantidade de produção, prometer venda futura, usar linguagem de certeza absoluta.`,
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    }),
  });

  if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
  const data = await res.json() as { choices: { message: { content: string } }[] };
  const raw = JSON.parse(data.choices[0].message.content);
  raw.generatedByAi = true;
  return insightOutputSchema.parse(raw);
}

function buildPrompt(trend: TrendTopic, segment: string, region: string): string {
  return `Analise esta tendência de moda brasileira e retorne um JSON com o seguinte schema:
{
  "tag": "Oportunidade" | "Alerta" | "Sinal cultural" | "Tendência",
  "title": "string (10-200 chars)",
  "body": "string (20-1000 chars)",
  "whatIsHappening": "string (10-500 chars)",
  "whereItAppears": "string (10-300 chars)",
  "consumerBehavior": "string (10-500 chars)",
  "whyItMightBeHappening": "string (10-500 chars)",
  "suggestedActions": ["string", ...] (1-5 itens, max 200 chars cada),
  "scores": {
    "consumption": 0-100,
    "search": 0-100,
    "social": 0-100,
    "context": 0-100,
    "saturation": 0-100
  }
}

Tendência: ${trend.name}
Categoria: ${trend.category}
Atributo: ${trend.attribute}
Segmento: ${segment}
Região: ${region}
Força do sinal: ${trend.signalScore}/100
Variação: ${trend.deltaPercent}%
Maturidade: ${trend.maturity}
Canal: ${trend.channel}
Nota: ${trend.note ?? "—"}`;
}

function generateWithFallback(trend: TrendTopic, segment: string, region: string): InsightOutput {
  const isGrowing = trend.deltaPercent > 0;
  const isSaturated = trend.maturity === "Saturada";
  const isEmerging = trend.maturity === "Emergente";

  let tag: InsightOutput["tag"] = "Tendência";
  if (isEmerging) tag = "Oportunidade";
  else if (isSaturated) tag = "Alerta";
  else if (trend.signalScore > 80) tag = "Sinal cultural";

  const saturation = isSaturated ? 75 : isEmerging ? 20 : 45;
  const searchScore = Math.min(100, Math.max(0, trend.signalScore + trend.deltaPercent / 2));
  const socialScore = Math.min(100, trend.signalScore - 5);
  const consumption = Math.min(100, trend.signalScore * 0.8);
  const context = 50;

  return insightOutputSchema.parse({
    tag,
    title: isGrowing
      ? `${trend.name} ganha força no segmento ${segment} — ${region}`
      : `Atenção: ${trend.name} mostra sinais de desaceleração`,
    body: `A tendência "${trend.name}" apresenta força de sinal ${trend.signalScore}/100 com variação de ${trend.deltaPercent > 0 ? "+" : ""}${trend.deltaPercent}% no período analisado. Maturidade atual: ${trend.maturity}.`,
    whatIsHappening: `A tendência "${trend.name}" (${trend.category}) está em estágio de ${trend.maturity.toLowerCase()} no mercado brasileiro, com força de sinal ${trend.signalScore}/100.`,
    whereItAppears: `Mais presente na região ${trend.region}, com maior tração no canal ${trend.channel}.`,
    consumerBehavior: isGrowing
      ? `Consumidores do segmento ${segment} parecem estar buscando ativamente por ${trend.attribute.toLowerCase()}, com interesse crescente detectado em múltiplos canais.`
      : `O interesse do consumidor por ${trend.name} parece estar se estabilizando, com menor frequência de buscas e menções recentes.`,
    whyItMightBeHappening: isEmerging
      ? `A emergência desta tendência pode estar associada a movimentos culturais e estéticos mais amplos, possivelmente impulsionados por editoriais e conteúdo nas redes sociais.`
      : isSaturated
      ? `A saturação pode ser resultado de alta disponibilidade no mercado e redução da exclusividade percebida pelo consumidor.`
      : `A consolidação desta tendência sugere uma aceitação ampla pelo mercado, com múltiplos canais reportando sinais consistentes.`,
    suggestedActions: isEmerging
      ? [
          `Avaliar desenvolvimento de peças-chave da tendência "${trend.name}" para a próxima coleção`,
          `Monitorar lojas referência na região ${trend.region} para validação visual`,
          `Testar comunicação com pequenos lotes antes de escalar`,
        ]
      : isSaturated
      ? [
          `Considerar diferenciação por acabamento, exclusividade ou nicho dentro de "${trend.name}"`,
          `Avaliar oportunidade em paleta ou silhueta adjacente ainda não saturada`,
          `Revisar estratégia de preço para manter competitividade`,
        ]
      : [
          `Manter presença em "${trend.name}" com foco em qualidade e posicionamento`,
          `Explorar variações de cor e material dentro da tendência`,
          `Identificar subcategorias emergentes dentro do tema`,
        ],
    scores: {
      consumption: Math.round(consumption),
      search: Math.round(searchScore),
      social: Math.round(socialScore),
      context: Math.round(context),
      saturation: Math.round(saturation),
    },
    generatedByAi: false,
  });
}
