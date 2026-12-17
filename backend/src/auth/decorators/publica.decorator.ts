import { SetMetadata } from '@nestjs/common';

export const ROTA_PUBLICA = 'simeh:rota-publica';

export const Publica = () => SetMetadata(ROTA_PUBLICA, true);
