import { Injectable, Scope } from '@nestjs/common';
import { ContextIdFactory } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { AOP_CLASS_METADATA_KEY, AOP_ORDER_METADATA_KEY, Aspect } from './aspect';

describe('Aspect', () => {
  it('should set AOP_CLASS_METADATA_KEY to true', () => {
    @Aspect()
    class TestAspect {}

    const metadata = Reflect.getMetadata(AOP_CLASS_METADATA_KEY, TestAspect);
    expect(metadata).toBe(true);
  });

  it('should set AOP_ORDER_METADATA_KEY to the specified order', () => {
    const order = 5;
    @Aspect({ order })
    class TestAspectWithOrder {}

    const metadata = Reflect.getMetadata(AOP_ORDER_METADATA_KEY, TestAspectWithOrder);
    expect(metadata).toBe(order);
  });

  it('should default AOP_ORDER_METADATA_KEY to Number.MAX_SAFE_INTEGER if not specified', () => {
    @Aspect()
    class TestAspectDefaultOrder {}

    const metadata = Reflect.getMetadata(AOP_ORDER_METADATA_KEY, TestAspectDefaultOrder);
    expect(metadata).toBe(Number.MAX_SAFE_INTEGER);
  });

  it('preserves an explicitly configured request scope', async () => {
    @Aspect()
    @Injectable({ scope: Scope.REQUEST })
    class RequestScopedAspect {}

    const module = await Test.createTestingModule({ providers: [RequestScopedAspect] }).compile();

    try {
      const firstRequest = ContextIdFactory.create();
      const secondRequest = ContextIdFactory.create();
      const first = await module.resolve(RequestScopedAspect, firstRequest);

      expect(await module.resolve(RequestScopedAspect, firstRequest)).toBe(first);
      expect(await module.resolve(RequestScopedAspect, secondRequest)).not.toBe(first);
    } finally {
      await module.close();
    }
  });
});
