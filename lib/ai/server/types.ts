import "server-only";

export type Meta = { provider: string; model: string; tokensIn: number; tokensOut: number; cost: number; ms: number; demo: boolean; note?: string };
export type TextResult = { output: unknown; meta: Meta };

export class AiError extends Error {
  constructor(message: string, public status = 500, public code = "error") {
    super(message);
  }
}
