import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';

import { Perfis } from '../auth/decorators/perfis.decorator';
import {
  AlterarAtivoDto,
  AlterarPerfilDto,
  ListarUsuariosDto,
} from './dto/administrar-usuario.dto';
import { PerfilUsuario } from './enums/perfil-usuario.enum';
import { UsuariosService } from './usuarios.service';
import type { UsuarioPublico } from './usuarios.service';

@Controller('usuarios')
@Perfis(PerfilUsuario.AdministradorSistema, PerfilUsuario.ResponsavelEstoque)
export class UsuariosController {
  constructor(private readonly usuarios: UsuariosService) {}

  @Get()
  listar(
    @Query() consulta: ListarUsuariosDto,
    @Req() requisicao: Request & { usuario: UsuarioPublico },
  ) {
    return this.usuarios.listar(
      consulta.pagina,
      consulta.limite,
      requisicao.usuario,
    );
  }

  @Patch(':id/ativo')
  alterarAtivo(
    @Param('id') id: string,
    @Body() dados: AlterarAtivoDto,
    @Req() requisicao: Request & { usuario: UsuarioPublico },
  ) {
    return this.usuarios.alterarAtivo(id, dados.ativo, requisicao.usuario);
  }

  @Patch(':id/perfil')
  alterarPerfil(
    @Param('id') id: string,
    @Body() dados: AlterarPerfilDto,
    @Req() requisicao: Request & { usuario: UsuarioPublico },
  ) {
    return this.usuarios.alterarPerfil(id, dados.perfil, requisicao.usuario);
  }
}
