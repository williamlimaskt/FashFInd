import { z } from "zod";

export const insightOutputSchema = z.object({
  tag: z.enum(["Oportunidade", "Alerta", "Sinal cultural", "Tendência"]),
  title: z.string().min(10).max(200),
  body: z.string().min(20).max(1000),
  whatIsHappening: z.string().min(10).max(500),
  whereItAppears: z.string().min(10).max(300),
  consumerBehavior: z.string().min(10).max(500),
  whyItMightBeHappening: z.string().min(10).max(500),
  suggestedActions: z.array(z.string().max(200)).min(1).max(5),
  scores: z.object({
    consumption: z.number().int().min(0).max(100),
    search: z.number().int().min(0).max(100),
    social: z.number().int().min(0).max(100),
    context: z.number().int().min(0).max(100),
    saturation: z.number().int().min(0).max(100),
  }),
  generatedByAi: z.boolean(),
});

export type InsightOutput = z.infer<typeof insightOutputSchema>;
