/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Usuario, UsuarioSchema } from './schemas/usuario.schema';
import { SenhasService } from './senhas.service';
import { UsuariosService } from './usuarios.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Usuario.name,
        schema: UsuarioSchema,
      },
    ]),
  ],

  providers: [SenhasService, UsuariosService],

  exports: [SenhasService, UsuariosService],
})
export class UsuariosModule { }
