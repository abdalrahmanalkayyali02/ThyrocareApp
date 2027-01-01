import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('returns "Hello World!"', () => {
    expect(new HealthController().getHello()).toBe('Hello World!');
  });
});
