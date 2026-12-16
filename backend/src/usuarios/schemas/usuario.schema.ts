import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';

import { PerfilUsuario } from '../enums/perfil-usuario.enum';

export type UsuarioDocument = HydratedDocument<Usuario>;

@Schema({
  collection: 'usuarios',

  timestamps: {
    createdAt: 'criadoEm',
    updatedAt: 'atualizadoEm',
  },

  strict: 'throw',
})
export class Usuario {
  @Prop({
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 120,
  })
  nome!: string;

  @Prop({
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 254,
  })
  email!: string;

  @Prop({
    required: true,
    select: false,
  })
  senhaHash!: string;

  @Prop({
    type: String,
    trim: true,
    maxlength: 100,
    default: null,
  })
  cargo!: string | null;

  @Prop({
    type: SchemaTypes.ObjectId,
    ref: 'Setor',
    default: null,
  })
  setorId!: Types.ObjectId | null;

  @Prop({
    type: String,
    enum: PerfilUsuario,
    required: true,
    default: PerfilUsuario.Solicitante,
  })
  perfil!: PerfilUsuario;

  @Prop({
    default: true,
  })
  ativo!: boolean;

  @Prop({
    type: Boolean,
    default: false,
    immutable: true,
  })
  administradorPrincipal!: boolean;

  @Prop({
    type: String,
    default: null,
  })
  fotoUrl!: string | null;

  criadoEm!: Date;
  atualizadoEm!: Date;
}

export const UsuarioSchema = SchemaFactory.createForClass(Usuario);

UsuarioSchema.index(
  { email: 1 },
  {
    unique: true,
    name: 'usuarios_email_unico',
  },
);

UsuarioSchema.index(
  { administradorPrincipal: 1 },
  {
    unique: true,
    partialFilterExpression: {
      administradorPrincipal: true,
    },
    name: 'usuarios_administrador_principal_unico',
  },
);

UsuarioSchema.set('toJSON', {
  transform: (_documento, retorno) => {
    Reflect.deleteProperty(retorno, 'senhaHash');

    return retorno;
  },
});
