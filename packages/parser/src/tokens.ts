import { Lexer, createToken } from 'chevrotain';

const Whitespace = createToken({
  name: 'Whitespace',
  pattern: /[ \t\r\n]+/,
  group: Lexer.SKIPPED,
});

const RequestSeparator = createToken({
  name: 'RequestSeparator',
  pattern: /###/,
});

const LineComment = createToken({
  name: 'LineComment',
  pattern: /(?:#|\/\/)[^\r\n]*/,
  group: Lexer.SKIPPED,
});

const Template = createToken({
  name: 'Template',
  pattern: /\{\{\s*[a-zA-Z_][a-zA-Z0-9_.]*\s*\}\}/,
});

const LCurly = createToken({ name: 'LCurly', pattern: /\{/ });
const RCurly = createToken({ name: 'RCurly', pattern: /\}/ });
const Colon = createToken({ name: 'Colon', pattern: /:/ });
const Comma = createToken({ name: 'Comma', pattern: /,/ });
const Dot = createToken({ name: 'Dot', pattern: /\./ });

const AtHost = createToken({ name: 'AtHost', pattern: /@host\b/ });
const AtProto = createToken({ name: 'AtProto', pattern: /@proto\b/ });

const StringLiteral = createToken({
  name: 'StringLiteral',
  pattern: /"(?:[^"\\\r\n]|\\.)*"/,
});

const NumberLiteral = createToken({
  name: 'NumberLiteral',
  pattern: /-?\d+(?:\.\d+)?/,
});

const Identifier = createToken({
  name: 'Identifier',
  pattern: /[a-zA-Z_][a-zA-Z0-9_]*/,
});

const True = createToken({ name: 'True', pattern: /true/, longer_alt: Identifier });
const False = createToken({ name: 'False', pattern: /false/, longer_alt: Identifier });

const Service = createToken({ name: 'Service', pattern: /SERVICE/, longer_alt: Identifier });
const Body = createToken({ name: 'Body', pattern: /BODY/, longer_alt: Identifier });
const Metadata = createToken({ name: 'Metadata', pattern: /METADATA/, longer_alt: Identifier });

export const allTokens = [
  Whitespace,
  RequestSeparator,
  LineComment,
  Template,
  LCurly,
  RCurly,
  Colon,
  Comma,
  Dot,
  AtHost,
  AtProto,
  StringLiteral,
  NumberLiteral,
  True,
  False,
  Service,
  Body,
  Metadata,
  Identifier,
];

export const tokens = {
  Whitespace,
  RequestSeparator,
  LineComment,
  Template,
  LCurly,
  RCurly,
  Colon,
  Comma,
  Dot,
  AtHost,
  AtProto,
  StringLiteral,
  NumberLiteral,
  True,
  False,
  Service,
  Body,
  Metadata,
  Identifier,
};
