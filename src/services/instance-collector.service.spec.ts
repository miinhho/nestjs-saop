import { DiscoveryService } from '@nestjs/core';
import type { Mocked } from 'vitest';
import { AOP_CLASS_METADATA_KEY } from '../decorators';
import type { IAOPDecorator } from '../interfaces';
import { InstanceCollector } from './instance-collector.service';

describe('InstanceCollector', () => {
  let service: InstanceCollector;
  let mockDiscoveryService: Mocked<DiscoveryService>;

  beforeEach(() => {
    mockDiscoveryService = {
      getControllers: vi.fn(),
      getProviders: vi.fn(),
    } as any;

    service = new InstanceCollector(mockDiscoveryService);
  });

  describe('collectAllInstances', () => {
    it('should collect all controllers and providers', () => {
      const mockControllers = [
        { instance: 'controller1' } as any,
        { instance: 'controller2' } as any,
      ];
      const mockProviders = [{ instance: 'provider1' } as any, { instance: 'provider2' } as any];

      mockDiscoveryService.getControllers.mockReturnValue(mockControllers);
      mockDiscoveryService.getProviders.mockReturnValue(mockProviders);

      const result = service.collectAllInstances();

      expect(result).toEqual([...mockControllers, ...mockProviders]);
      expect(mockDiscoveryService.getControllers).toHaveBeenCalled();
      expect(mockDiscoveryService.getProviders).toHaveBeenCalled();
    });
  });

  describe('collectAOPDecorators', () => {
    it('should collect AOP decorators from providers', () => {
      const mockAOPDecorator: IAOPDecorator = {
        before: vi.fn(),
        after: vi.fn(),
        afterReturning: vi.fn(),
        afterThrowing: vi.fn(),
        around: vi.fn(),
      };

      const mockProviders = [
        { instance: mockAOPDecorator } as any,
        { instance: 'nonAOPProvider' } as any,
      ];

      const hasMetadata = vi
        .spyOn(Reflect, 'hasMetadata')
        .mockReturnValueOnce(true) // First provider is AOP decorator
        .mockReturnValueOnce(false); // Second is not

      mockDiscoveryService.getProviders.mockReturnValue(mockProviders);

      const result = service.collectAOPDecorators();

      expect(result).toEqual([mockAOPDecorator]);
      expect(hasMetadata).toHaveBeenCalledWith(
        AOP_CLASS_METADATA_KEY,
        mockAOPDecorator.constructor,
      );
    });

    it('should cache the result and not re-scan providers on subsequent calls', () => {
      vi.spyOn(Reflect, 'hasMetadata').mockReturnValue(false);
      mockDiscoveryService.getProviders.mockReturnValue([{ instance: {} } as any]);

      const first = service.collectAOPDecorators();
      const second = service.collectAOPDecorators();

      // Same cached array reference, and providers scanned only once.
      expect(second).toBe(first);
      expect(mockDiscoveryService.getProviders).toHaveBeenCalledTimes(1);
    });
  });

  describe('isAOPDecorator', () => {
    it('should called with constructor of AOP decorator instance', () => {
      const mockInstance = {};
      const wrapper = { instance: mockInstance };

      const hasMetadata = vi.spyOn(Reflect, 'hasMetadata').mockReturnValue(true);

      (service as any).isAOPDecorator(wrapper);

      expect(hasMetadata).toHaveBeenCalledWith(AOP_CLASS_METADATA_KEY, mockInstance.constructor);
    });
  });
});
