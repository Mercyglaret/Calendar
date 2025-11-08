import 'zone.js';
import 'zone.js/testing';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting
} from '@angular/platform-browser-dynamic/testing';

declare const require: {
  context(path: string, deep?: boolean, filter?: RegExp): {
    <T>(id: string): T;
    keys(): string[];
  };
};

const initializers: Array<() => void> = [];
const finalizers: Array<(() => void) | Promise<void>> = [];
getTestBed().onDestroy(finalizers.push);
initializers.push(
  () => getTestBed().initTestEnvironment(
    BrowserDynamicTestingModule,
    platformBrowserDynamicTesting(),
    // Load module as described here: https://github.com/angular/angular/blob/main/packages/platform-browser-dynamic/testing/src/test_bed.ts#L1137
    // Alternatively, you can specify the environment:
    // { teardown: { destroyAfterEach: false }}
  )
);

Promise.all(initializers.map(fn => fn())).then(() => require.context('.', true, /\.spec\.ts$/),
  err => console.error('Error while initializing (rendering test module):', err),
).then(() => finalizers.forEach(fn => fn?.()))
.catch(err => console.error('Error while running tests:', err));
