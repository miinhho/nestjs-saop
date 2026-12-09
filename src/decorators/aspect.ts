import { applyDecorators, Injectable, SetMetadata } from '@nestjs/common';
import { SCOPE_OPTIONS_METADATA } from '@nestjs/common/constants';

/**
 * AOP class metadata key for ＠Aspect decorator
 *
 * This key is used internally by the AOP system to recognize and process
 * aspect classes during application initialization.
 *
 * @internal
 */
export const AOP_CLASS_METADATA_KEY = Symbol('saop:class');

/**
 * AOP order metadata key for the ＠Aspect decorator.
 *
 * This key is used to store the execution order of aspects.
 *
 * @internal
 */
export const AOP_ORDER_METADATA_KEY = Symbol('saop:order');

/**
 * Options for the ＠Aspect decorator
 *
 * @property `order` - The order in which this aspect should be applied. Lower values execute first. Default is `Number.MAX_SAFE_INTEGER`.
 */
export type AspectOptions = {
  /**
   * The order in which this aspect should be applied.
   * Lower values execute first. Default is Number.MAX_SAFE_INTEGER.
   */
  order?: number;
};

/**
 * Class decorator to mark a class as AOP decorator
 *
 * Marks the class as injectable without replacing its configured scope.
 * Register the class as a Nest provider to apply its advice.
 *
 * @param order - The order in which this aspect should be applied. Lower values execute first.
 * @returns A class decorator function
 *
 * @example
 * ```typescript
 * ＠Aspect({ order: 1 })
 * export class LoggingAspect {
 *   // AOP methods will be implemented here
 * }
 * ```
 */
export const Aspect = ({ order = Number.MAX_SAFE_INTEGER }: AspectOptions = {}): ClassDecorator =>
  applyDecorators(
    SetMetadata(AOP_CLASS_METADATA_KEY, true),
    SetMetadata(AOP_ORDER_METADATA_KEY, order),
    (target: Function) => {
      Injectable(Reflect.getMetadata(SCOPE_OPTIONS_METADATA, target))(target);
    },
  );
