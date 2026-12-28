import { PasswordService } from './password.service';

describe('PasswordService', () => {
  const service = new PasswordService();

  it('hashes and verifies passwords using argon2id', async () => {
    const hash = await service.hash('Admin@1234');

    expect(hash).toContain('$argon2id$');
    await expect(service.verify(hash, 'Admin@1234')).resolves.toBe(true);
    await expect(service.verify(hash, 'WrongPassword1')).resolves.toBe(false);
  });
});
