import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';

const limparTexto = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ListarSetoresDto {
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

export class CriarSetorDto {
  @Transform(limparTexto)
  @IsString({ message: 'Informe o nome do setor.' })
  @MinLength(2, {
    message: 'O nome precisa ter pelo menos 2 caracteres.',
  })
  @MaxLength(100, {
    message: 'O nome pode ter até 100 caracteres.',
  })
  nome!: string;

  @Transform(limparTexto)
  @IsString({
    message: 'A descrição deve ser um texto.',
  })
  @MaxLength(300, {
    message: 'A descrição pode ter até 300 caracteres.',
  })
  descricao = '';
}

export class EditarSetorDto {
  @IsInt({
    message: 'A versão do setor é inválida. Atualize a lista.',
  })
  @Min(0)
  versao!: number;

  @ValidateIf((_objeto, valor) => valor !== undefined)
  @Transform(limparTexto)
  @IsString({ message: 'Informe o nome do setor.' })
  @MinLength(2, {
    message: 'O nome precisa ter pelo menos 2 caracteres.',
  })
  @MaxLength(100, {
    message: 'O nome pode ter até 100 caracteres.',
  })
  nome?: string;

  @ValidateIf((_objeto, valor) => valor !== undefined)
  @Transform(limparTexto)
  @IsString({
    message: 'A descrição deve ser um texto.',
  })
  @MaxLength(300, {
    message: 'A descrição pode ter até 300 caracteres.',
  })
  descricao?: string;
}

export class AlterarSituacaoSetorDto {
  @IsBoolean({
    message: 'Informe uma situação válida.',
  })
  ativo!: boolean;

  @IsInt({
    message: 'A versão do setor é inválida. Atualize a lista.',
  })
  @Min(0)
  versao!: number;
}
