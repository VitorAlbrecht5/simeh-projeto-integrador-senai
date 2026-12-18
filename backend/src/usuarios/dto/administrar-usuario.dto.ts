import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, Max, Min } from 'class-validator';

import { PerfilUsuario } from '../enums/perfil-usuario.enum';

export class ListarUsuariosDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  pagina = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limite = 20;
}

export class AlterarAtivoDto {
  @IsBoolean()
  ativo!: boolean;
}

export class AlterarPerfilDto {
  @IsEnum(PerfilUsuario)
  perfil!: PerfilUsuario;
}
