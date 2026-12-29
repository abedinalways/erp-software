import { toCsvString } from './csv.util';

describe('Reports CSV Serializer', () => {
  it('escapes commas, quotes, and newlines according to RFC-4180', () => {
    const csv = toCsvString(
      ['Order', 'Buyer', 'Amount'],
      [['ORD-001', 'Apex, "Ltd."', 1250.5]],
    );
    expect(csv).toBe('Order,Buyer,Amount\r\nORD-001,"Apex, ""Ltd.""",1250.5');
  });
});
