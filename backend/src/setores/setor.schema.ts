import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type SetorDocument = HydratedDocument<Setor>;

@Schema({
  collection: 'setores',
  timestamps: {
    createdAt: 'criadoEm',
    updatedAt: 'atualizadoEm',
  },
  strict: 'throw',
})
export class Setor {
  @Prop({
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100,
  })
  nome!: string;

  @Prop({
    required: true,
    select: false,
  })
  chaveNome!: string;

  @Prop({
    trim: true,
    maxlength: 300,
    default: '',
  })
  descricao!: string;

  @Prop({
    type: Boolean,
    default: true,
  })
  ativo!: boolean;
}

export const SetorSchema = SchemaFactory.createForClass(Setor);

SetorSchema.index(
  { chaveNome: 1 },
  {
    unique: true,
    name: 'setores_nome_unico',
  },
);
