import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';

export type SessaoDocument = HydratedDocument<Sessao>;

@Schema({
  collection: 'sessoes',
  timestamps: {
    createdAt: 'criadaEm',
    updatedAt: false,
  },
})
export class Sessao {
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: 'Usuario',
    required: true,
    immutable: true,
  })
  usuarioId!: Types.ObjectId;

  @Prop({
    required: true,
    select: false,
    immutable: true,
  })
  segredoHash!: string;

  @Prop({
    type: Date,
    required: true,
    immutable: true,
  })
  expiraEm!: Date;
}

export const SessaoSchema = SchemaFactory.createForClass(Sessao);

SessaoSchema.index({ segredoHash: 1 }, { unique: true });
SessaoSchema.index({ expiraEm: 1 }, { expireAfterSeconds: 0 });
