import { IData } from './DataInterface';
import { IntegerData } from './IntegerData';

export class CpfData implements IData {
  value: string;
  token: string;
  IntData: IntegerData;

  private readonly BASE_MOD = 1_000_000_000;

  constructor(value: string, chaveKey: string) {
    this.value = value;
    this.token = chaveKey;
    const baseCpf = Math.trunc(Number(value) / 100);
    this.IntData = new IntegerData(baseCpf, chaveKey);
  }

  private mod(n: number, m: number): number {
    return ((n % m) + m) % m;
  }

  dvCpf(base: string): number {
    const n = base.length;
    let sum = 0;

    for (let i = 0; i < n; i++) {
      const digit = base.charCodeAt(i) - 48; // '0' is ASCII 48
      sum += digit * (n + 1 - i);
    }

    const resto = sum % 11;
    return resto < 2 ? 0 : 11 - resto;
  }

  generateCpf(cpf: string): string {
    const base = String(cpf).padStart(9, '0');
    const d1 = this.dvCpf(base);
    const d2 = this.dvCpf(`${base}${d1}`);
    return `${base}${d1}${d2}`;
  }

  crypt(): string {
    // O deslocamento aplicado pela IntegerData é a diferença entre o valor criptografado e o valor original
    const offset = this.IntData.crypt() - this.IntData.value;
    const baseCpf = Math.trunc(Number(this.value) / 100);
    const baseCrypted = this.mod(baseCpf + offset, this.BASE_MOD);
    return this.generateCpf(String(baseCrypted));
  }

  decrypt(valueCrypted: string): string {
    const offset = this.IntData.crypt() - this.IntData.value;
    const baseCrypted = Math.trunc(Number(valueCrypted) / 100);
    const baseDecrypted = this.mod(baseCrypted - offset, this.BASE_MOD);
    return this.generateCpf(String(baseDecrypted));
  }
}