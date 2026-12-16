import { Injectable } from '@nestjs/common';
import { argon2id, hash, verify } from 'argon2';

@Injectable()
export class SenhasService {
  gerarHash(senha: string): Promise<string> {
    return hash(senha, {
      type: argon2id,
    });
  }

  verificar(senha: string, hashSalvo: string): Promise<boolean> {
    return verify(hashSalvo, senha);
  }
}
