import { Lexer } from 'chevrotain';
import type { ILexingResult } from 'chevrotain';
import { allTokens } from './tokens.js';

export const grpcLexer = new Lexer(allTokens, {
  positionTracking: 'full',
});

export function tokenize(input: string): ILexingResult {
  return grpcLexer.tokenize(input);
}
