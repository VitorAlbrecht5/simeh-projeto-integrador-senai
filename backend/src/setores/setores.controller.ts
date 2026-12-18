import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { Perfis } from '../auth/decorators/perfis.decorator';
import { PerfilUsuario } from '../usuarios/enums/perfil-usuario.enum';
import {
  AlterarSituacaoSetorDto,
  CriarSetorDto,
  EditarSetorDto,
  ListarSetoresDto,
} from './setores.dto';
import { SetoresService } from './setores.service';

@Controller('setores')
@Perfis(PerfilUsuario.AdministradorSistema)
export class SetoresController {
  constructor(private readonly setores: SetoresService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  listar(@Query() consulta: ListarSetoresDto) {
    return this.setores.listar(consulta.pagina, consulta.limite);
  }

  @Get('ativos')
  @Perfis(PerfilUsuario.AdministradorSistema, PerfilUsuario.ResponsavelEstoque)
  @Header('Cache-Control', 'no-store')
  listarAtivos() {
    return this.setores.listarAtivos();
  }

  @Post()
  @Header('Cache-Control', 'no-store')
  criar(@Body() dados: CriarSetorDto) {
    return this.setores.criar(dados);
  }

  @Patch(':id')
  @Header('Cache-Control', 'no-store')
  editar(@Param('id') id: string, @Body() dados: EditarSetorDto) {
    return this.setores.editar(id, dados);
  }

  @Patch(':id/ativo')
  @Header('Cache-Control', 'no-store')
  alterarSituacao(
    @Param('id') id: string,
    @Body() dados: AlterarSituacaoSetorDto,
  ) {
    return this.setores.alterarSituacao(id, dados.ativo, dados.versao);
  }
}
