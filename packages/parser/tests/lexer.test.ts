import { describe, expect, it } from 'vitest';
import { tokenize } from '../src/index.js';

const types = (input: string): string[] => tokenize(input).tokens.map((t) => t.tokenType.name);

const images = (input: string): string[] => tokenize(input).tokens.map((t) => t.image);

describe('grpc lexer — directives', () => {
  it('tokenizes @host directive with quoted host', () => {
    const result = tokenize('@host "localhost:50051"');
    expect(result.errors).toEqual([]);
    expect(types('@host "localhost:50051"')).toEqual(['AtHost', 'StringLiteral']);
  });

  it('tokenizes @proto directive with quoted path', () => {
    const result = tokenize('@proto "./proto/user.proto"');
    expect(result.errors).toEqual([]);
    expect(types('@proto "./proto/user.proto"')).toEqual(['AtProto', 'StringLiteral']);
  });

  it('does not match @hostname as @host', () => {
    expect(tokenize('@hostname').errors.length).toBeGreaterThan(0);
  });
});

describe('grpc lexer — request separator', () => {
  it('recognizes ### as RequestSeparator', () => {
    expect(types('###')).toEqual(['RequestSeparator']);
  });

  it('recognizes ### with trailing description', () => {
    expect(types('### Get user by id')).toEqual([
      'RequestSeparator',
      'Identifier',
      'Identifier',
      'Identifier',
      'Identifier',
    ]);
  });

  it('does not confuse ### with line comment starting #', () => {
    const result = tokenize('###\n# this is a comment\nfoo');
    expect(result.errors).toEqual([]);
    expect(result.tokens.map((t) => t.tokenType.name)).toEqual(['RequestSeparator', 'Identifier']);
  });
});

describe('grpc lexer — comments', () => {
  it('skips # comments', () => {
    const result = tokenize('# this is a comment\nfoo');
    expect(result.errors).toEqual([]);
    expect(images('# this is a comment\nfoo')).toEqual(['foo']);
  });

  it('skips // comments', () => {
    const result = tokenize('// also a comment\nfoo');
    expect(result.errors).toEqual([]);
    expect(images('// also a comment\nfoo')).toEqual(['foo']);
  });

  it('handles multiple comment styles in one input', () => {
    const result = tokenize('# one\n// two\nfoo // tail\nbar # tail');
    expect(result.errors).toEqual([]);
    expect(result.tokens.map((t) => t.image)).toEqual(['foo', 'bar']);
  });
});

describe('grpc lexer — keywords', () => {
  it('recognizes SERVICE keyword', () => {
    expect(types('SERVICE UserService.GetUser')).toEqual([
      'Service',
      'Identifier',
      'Dot',
      'Identifier',
    ]);
  });

  it('recognizes BODY and METADATA keywords with braces', () => {
    expect(types('BODY {} METADATA {}')).toEqual([
      'Body',
      'LCurly',
      'RCurly',
      'Metadata',
      'LCurly',
      'RCurly',
    ]);
  });

  it('does not match SERVICEABLE as Service keyword', () => {
    expect(types('SERVICEABLE')).toEqual(['Identifier']);
  });

  it('does not match BODYGUARD as Body keyword', () => {
    expect(types('BODYGUARD')).toEqual(['Identifier']);
  });
});

describe('grpc lexer — literals', () => {
  it('parses simple string literal', () => {
    const result = tokenize('"hello world"');
    expect(result.errors).toEqual([]);
    expect(result.tokens).toHaveLength(1);
    expect(result.tokens[0]?.tokenType.name).toBe('StringLiteral');
    expect(result.tokens[0]?.image).toBe('"hello world"');
  });

  it('parses string literal with escaped quotes', () => {
    const input = '"hello \\"world\\""';
    const result = tokenize(input);
    expect(result.errors).toEqual([]);
    expect(result.tokens).toHaveLength(1);
    expect(result.tokens[0]?.tokenType.name).toBe('StringLiteral');
  });

  it('does not allow raw newlines inside string', () => {
    const result = tokenize('"unterminated\nrest"');
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('parses positive integers', () => {
    expect(images('42 100 0')).toEqual(['42', '100', '0']);
    expect(types('42')).toEqual(['NumberLiteral']);
  });

  it('parses negative integers', () => {
    expect(images('-17 -1')).toEqual(['-17', '-1']);
    expect(types('-17')).toEqual(['NumberLiteral']);
  });

  it('parses floats', () => {
    expect(images('3.14 -0.5')).toEqual(['3.14', '-0.5']);
  });

  it('parses booleans as keyword tokens', () => {
    expect(types('true false')).toEqual(['True', 'False']);
  });

  it('does not match true/false as part of identifier', () => {
    expect(types('truthy falsey')).toEqual(['Identifier', 'Identifier']);
  });
});

describe('grpc lexer — templates', () => {
  it('matches simple {{name}} template', () => {
    const result = tokenize('{{userId}}');
    expect(result.errors).toEqual([]);
    expect(result.tokens).toHaveLength(1);
    expect(result.tokens[0]?.tokenType.name).toBe('Template');
    expect(result.tokens[0]?.image).toBe('{{userId}}');
  });

  it('matches {{dotted.path}} template', () => {
    const result = tokenize('{{user.profile.name}}');
    expect(result.errors).toEqual([]);
    expect(result.tokens).toHaveLength(1);
    expect(result.tokens[0]?.tokenType.name).toBe('Template');
  });

  it('allows whitespace inside braces', () => {
    const result = tokenize('{{ token }}');
    expect(result.errors).toEqual([]);
    expect(result.tokens).toHaveLength(1);
    expect(result.tokens[0]?.tokenType.name).toBe('Template');
  });

  it('does not eat plain {} as Template', () => {
    expect(types('{}')).toEqual(['LCurly', 'RCurly']);
  });
});

describe('grpc lexer — full request example', () => {
  const input = `
@host "localhost:50051"
@proto "./user.proto"

### Get user
SERVICE UserService.GetUser
BODY {
  id: "u-123"
  active: true
  age: 42
}
METADATA {
  authorization: "Bearer x"
}
`;

  it('lexes without errors', () => {
    expect(tokenize(input).errors).toEqual([]);
  });

  it('emits the expected token-type set', () => {
    const seen = new Set(tokenize(input).tokens.map((t) => t.tokenType.name));
    for (const expected of [
      'AtHost',
      'AtProto',
      'RequestSeparator',
      'Service',
      'Body',
      'Metadata',
      'LCurly',
      'RCurly',
      'Colon',
      'Dot',
      'Identifier',
      'StringLiteral',
      'NumberLiteral',
      'True',
    ]) {
      expect(seen.has(expected)).toBe(true);
    }
  });

  it('tracks line and column for tokens', () => {
    const result = tokenize(input);
    const atHost = result.tokens.find((t) => t.tokenType.name === 'AtHost');
    expect(atHost?.startLine).toBe(2);
    expect(atHost?.startColumn).toBe(1);
  });
});

describe('grpc lexer — error reporting', () => {
  it('reports errors for unknown characters', () => {
    const result = tokenize('?');
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
