import { SetMetadata } from '@nestjs/common';

import { PerfilUsuario } from '../../usuarios/enums/perfil-usuario.enum';

export const PERFIS_PERMITIDOS = 'simeh:perfis-permitidos';

export const Perfis = (...perfis: PerfilUsuario[]) =>
  SetMetadata(PERFIS_PERMITIDOS, perfis);
