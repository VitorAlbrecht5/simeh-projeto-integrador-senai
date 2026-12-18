import { PerfilUsuario } from './enums/perfil-usuario.enum';

export function perfisGerenciaveis(autor: {
  perfil: PerfilUsuario;
  administradorPrincipal: boolean;
}): PerfilUsuario[] {
  if (autor.perfil === PerfilUsuario.AdministradorSistema) {
    const abaixo = [
      PerfilUsuario.ResponsavelEstoque,
      PerfilUsuario.FuncionarioEstoque,
      PerfilUsuario.Solicitante,
    ];

    return autor.administradorPrincipal
      ? [PerfilUsuario.AdministradorSistema, ...abaixo]
      : abaixo;
  }

  if (autor.perfil === PerfilUsuario.ResponsavelEstoque) {
    return [PerfilUsuario.FuncionarioEstoque, PerfilUsuario.Solicitante];
  }

  return [];
}
