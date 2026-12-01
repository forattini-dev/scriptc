'use strict';
// yaml's Lexer: generator methods delegate with `yield*` and store the
// delegate's result in a field (`this.indentValue = yield* this.pushSpaces()`),
// also when the lexer is reached through an erased receiver.
class Lexer {
  *lex(source) {
    this.source = source;
    this.pos = 0;
    this.indentValue = -1;
    let next = 'line-start';
    while (next) next = yield* this.parseNext(next);
  }
  *parseNext(next) {
    switch (next) {
      case 'line-start':
        return yield* this.parseLineStart();
      case 'body':
        return yield* this.parseBody();
      default:
        return '';
    }
  }
  *parseLineStart() {
    this.indentValue = yield* this.pushSpaces();
    return 'body';
  }
  *pushSpaces() {
    let n = 0;
    while (this.source[this.pos] === ' ') {
      n++;
      this.pos++;
    }
    if (n) yield ' '.repeat(n);
    return n;
  }
  *parseBody() {
    const rest = this.source.slice(this.pos);
    this.pos = this.source.length;
    if (rest) yield rest;
    return '';
  }
}
const lexer = new Lexer();
console.log(JSON.stringify([...lexer.lex('   key: value')]), lexer.indentValue);
const lexers = [lexer, { lex: function* () { yield 'other'; } }];
const erased = lexers[0];
console.log(JSON.stringify([...erased.lex('  x')]), erased.indentValue);
