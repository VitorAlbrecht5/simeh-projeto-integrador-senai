import type {
    PerfilUsuario,
    UsuarioAutenticado,
} from './auth.service';

export const NOMES_PERFIS: Record<PerfilUsuario, string> = {
    ADMINISTRADOR_SISTEMA: 'Administrador do Sistema',
    RESPONSAVEL_ESTOQUE: 'Responsável pelo Estoque',
    FUNCIONARIO_ESTOQUE: 'Funcionário do Estoque',
    SOLICITANTE: 'Solicitante',
};

export function perfisGerenciaveis(
    usuario: UsuarioAutenticado | null,
): PerfilUsuario[] {
    if (usuario?.perfil === 'ADMINISTRADOR_SISTEMA') {
        const abaixo: PerfilUsuario[] = [
            'RESPONSAVEL_ESTOQUE',
            'FUNCIONARIO_ESTOQUE',
            'SOLICITANTE',
        ];

        return usuario.administradorPrincipal
            ? ['ADMINISTRADOR_SISTEMA', ...abaixo]
            : abaixo;
    }

    return usuario?.perfil === 'RESPONSAVEL_ESTOQUE'
        ? ['FUNCIONARIO_ESTOQUE', 'SOLICITANTE']
        : [];
}
