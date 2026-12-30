import '@voidbrain/bricks/components';
import '@voidbrain/bricks/patterns';
import '@voidbrain/bricks/surfaces';
import { afterEach, beforeEach, expect } from 'vitest';

// Angular compiles the components of a published library (Bricks) in the running test, all of them, when the library
// is first imported. Every page is loaded on demand, so the first test to open one paid for that inside its own 5 s,
// and on a busy CI machine passed them (B-020). The imports above do it before the first test; a test in which a
// library component is compiled fails.
interface Declaration {
  type: { name: string };
}
interface Facade {
  compileComponentDeclaration(env: unknown, url: string, declaration: Declaration): unknown;
  compiledInTest?: string[];
}

const facade = (globalThis as unknown as { ng: { ɵcompilerFacade: Facade } }).ng.ɵcompilerFacade;
if (!facade.compiledInTest) {
  facade.compiledInTest = [];
  const compile = facade.compileComponentDeclaration.bind(facade);
  facade.compileComponentDeclaration = (env, url, declaration) => {
    facade.compiledInTest!.push(declaration.type.name);
    return compile(env, url, declaration);
  };
}

beforeEach(() => {
  facade.compiledInTest = [];
});
afterEach(() => {
  expect(
    facade.compiledInTest,
    'library components compiled inside a test: import their entry point in src/app/testing/compiled-library.ts',
  ).toEqual([]);
});
