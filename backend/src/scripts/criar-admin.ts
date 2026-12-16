import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { isEmail } from 'class-validator';
import type { Model } from 'mongoose';

import { PerfilUsuario } from '../usuarios/enums/perfil-usuario.enum.js';
import { Usuario } from '../usuarios/schemas/usuario.schema.js';
import { SenhasService } from '../usuarios/senhas.service.js';

class ErroCadastroAdmin extends Error {}

interface DadosAdministrador {
  nome: string;
  email: string;
  senha: string;
}

export async function criarAdministradorPrincipal(
  usuarios: Model<Usuario>,
  senhas: SenhasService,
  dados: DadosAdministrador,
): Promise<boolean> {
  // Garante que os índices existem antes de cadastrar.
  await usuarios.createIndexes();

  if (await usuarios.exists({ administradorPrincipal: true })) {
    return false;
  }

  const nome = dados.nome.trim();
  const email = dados.email.trim().toLowerCase();
  const tamanhoSenha = Array.from(dados.senha).length;

  if (nome.length < 2 || nome.length > 120) {
    throw new ErroCadastroAdmin('O nome deve ter entre 2 e 120 caracteres.');
  }

  if (email.length > 254 || !isEmail(email)) {
    throw new ErroCadastroAdmin('Informe um e-mail válido.');
  }

  if (!dados.senha.trim() || tamanhoSenha < 15 || tamanhoSenha > 128) {
    throw new ErroCadastroAdmin('A senha deve ter entre 15 e 128 caracteres.');
  }

  if (await usuarios.exists({ email })) {
    throw new ErroCadastroAdmin(
      'Esse e-mail já está cadastrado. Nenhuma conta foi alterada.',
    );
  }

  const senhaHash = await senhas.gerarHash(dados.senha);

  await usuarios.create({
    nome,
    email,
    senhaHash,
    perfil: PerfilUsuario.AdministradorSistema,
    administradorPrincipal: true,
    ativo: true,
    cargo: 'Administrador do sistema',
    setorId: null,
    fotoUrl: null,
  });

  return true;
}

async function executar(): Promise<void> {
  if (!process.stdin.isTTY) {
    throw new ErroCadastroAdmin(
      'Execute este comando em um terminal interativo.',
    );
  }

  const { AppModule } = await import('../app.module.js');

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
    abortOnError: false,
  });

  try {
    const usuarios = app.get<Model<Usuario>>(getModelToken(Usuario.name));

    await usuarios.createIndexes();

    if (await usuarios.exists({ administradorPrincipal: true })) {
      console.log(
        'O administrador principal já existe. Nenhuma conta foi alterada.',
      );

      return;
    }

    const { input, password } = await import('@inquirer/prompts');

    const nome = await input({
      message: 'Nome do administrador principal:',
    });

    const email = await input({
      message: 'E-mail para entrar no SIMEH:',
    });

    const senha = await password({
      message: 'Crie uma senha exclusiva, com 15 a 128 caracteres:',
      mask: '*',
    });

    await password({
      message: 'Confirme a senha:',
      mask: '*',
      validate: (valor) => valor === senha || 'As senhas não coincidem.',
    });

    const criado = await criarAdministradorPrincipal(
      usuarios,
      app.get(SenhasService),
      { nome, email, senha },
    );

    console.log(
      criado
        ? 'Administrador principal criado com sucesso.'
        : 'O administrador principal já existe. Nenhuma conta foi alterada.',
    );
  } finally {
    await app.close();
  }
}

if (require.main === module) {
  void executar().catch((erro: unknown) => {
    if (erro instanceof ErroCadastroAdmin) {
      console.error(erro.message);
    } else if (erro instanceof Error && erro.name === 'ExitPromptError') {
      console.log('Cadastro cancelado.');
      process.exitCode = 130;
      return;
    } else if (
      erro &&
      typeof erro === 'object' &&
      'code' in erro &&
      erro.code === 11000
    ) {
      console.error(
        'Já existe uma conta com esse e-mail ou um administrador principal. Nenhuma conta foi alterada.',
      );
    } else {
      console.error(
        'Não foi possível criar o administrador. Confira a conexão e as permissões do banco para criar os índices.',
      );
    }

    process.exitCode = 1;
  });
}
