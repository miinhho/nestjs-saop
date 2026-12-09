/* global require, fetch */
/* eslint-disable @typescript-eslint/no-require-imports -- Exercise the published CommonJS entry point. */

require('reflect-metadata');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Controller, Get, Inject, Module } = require('@nestjs/common');
const { NestFactory } = require('@nestjs/core');
const { AOPDecorator, AOPModule, Aspect } = require('nestjs-saop');

function applyMethodDecorator(decorator, type, name) {
  const { prototype } = type;
  const descriptor = Object.getOwnPropertyDescriptor(prototype, name);
  Object.defineProperty(prototype, name, Reflect.decorate([decorator], prototype, name, descriptor));
}

test('applies advice to a factory provider through the HTTP adapter', async () => {
  const calls = [];
  class Trace extends AOPDecorator {
    before({ method }) {
      return () => calls.push(method.name);
    }
    afterThrowing({ error }) {
      return () => calls.push(error.message);
    }
  }
  Aspect()(Trace);

  class FactoryService {
    async greet() {
      return 'factory response';
    }
    fail() {
      throw new Error('probe error');
    }
  }
  applyMethodDecorator(Trace.before(), FactoryService, 'greet');
  applyMethodDecorator(Trace.afterThrowing(), FactoryService, 'fail');

  class ProbeController {
    constructor(service) {
      this.service = service;
    }
    greet() {
      return this.service.greet();
    }
    fail() {
      return this.service.fail();
    }
  }
  Inject(FactoryService)(ProbeController, undefined, 0);
  Controller()(ProbeController);
  applyMethodDecorator(Get(), ProbeController, 'greet');
  applyMethodDecorator(Get('error'), ProbeController, 'fail');

  class ProbeModule {}
  Module({
    imports: [AOPModule.forRoot()],
    controllers: [ProbeController],
    providers: [Trace, { provide: FactoryService, useFactory: () => new FactoryService() }],
  })(ProbeModule);

  const app = await NestFactory.create(ProbeModule, { logger: false, abortOnError: false });
  try {
    await app.listen(0, '127.0.0.1');
    const url = await app.getUrl();
    const ok = await fetch(url);
    assert.equal(ok.status, 200);
    assert.equal(await ok.text(), 'factory response');
    const failure = await fetch(`${url}/error`);
    assert.equal(failure.status, 500);
    assert.equal((await failure.json()).statusCode, 500);
    assert.deepEqual(calls, ['greet', 'probe error']);
  } finally {
    await app.close();
  }
});
