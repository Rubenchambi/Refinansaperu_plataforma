import { prisma } from '../../shared/database/prisma.client';
import { AppError } from '../../shared/middlewares/error.middleware';
import { ExportFormato } from './score-telefono.dto';
import {
  CarteraOption,
  PaginatedScoreContacto,
  ScoreContactoFilters,
  ScoreContactoResumen,
} from './score-telefono.entity';
import { scoreTelefonoExport } from './score-telefono.export';
import { IScoreTelefonoRepository } from './score-telefono.repository.interface';

export class ScoreTelefonoService {
  constructor(private readonly scoreRepository: IScoreTelefonoRepository) {}

  private async getAllowedCarteraIds(userId: number, role: string): Promise<number[] | null> {
    if (role === 'ADMIN') return null;

    const rows = await prisma.userCartera.findMany({
      where: { userId },
      select: { carteraId: true },
    });

    return rows.map((r) => r.carteraId);
  }

  private async assertCarteraAccess(
    userId: number,
    role: string,
    carteraId: number
  ): Promise<void> {
    const allowed = await this.getAllowedCarteraIds(userId, role);
    if (allowed !== null && !allowed.includes(carteraId)) {
      throw new AppError(403, 'No tienes permisos asignados para consultar esta cartera');
    }
  }

  async getCarteras(userId: number, role: string): Promise<CarteraOption[]> {
    const allowed = await this.getAllowedCarteraIds(userId, role);
    return this.scoreRepository.getCarterasDisponibles(allowed);
  }

  async getContacto(
    userId: number,
    role: string,
    filters: ScoreContactoFilters
  ): Promise<PaginatedScoreContacto> {
    await this.assertCarteraAccess(userId, role, filters.carteraId);
    return this.scoreRepository.findContactoPaginated(filters);
  }

  async getContactoResumen(
    userId: number,
    role: string,
    filters: Omit<ScoreContactoFilters, 'page' | 'limit'>
  ): Promise<ScoreContactoResumen> {
    await this.assertCarteraAccess(userId, role, filters.carteraId);
    return this.scoreRepository.getContactoResumen(filters);
  }

  async exportContacto(
    userId: number,
    role: string,
    filters: Omit<ScoreContactoFilters, 'page' | 'limit'>,
    formato: ExportFormato
  ): Promise<{ buffer: Buffer; filename: string; contentType: string }> {
    await this.assertCarteraAccess(userId, role, filters.carteraId);
    const items = await this.scoreRepository.findContactoAllForExport(filters);

    const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const baseName = `SCORE_CONTACTO_C${filters.carteraId}_${dateTag}`;

    switch (formato) {
      case 'predictivo_txt': {
        const content = scoreTelefonoExport.buildPredictivoPipe(items);
        return {
          buffer: Buffer.from(content, 'utf-8'),
          filename: `${baseName}_PREDICTIVO.txt`,
          contentType: 'text/plain; charset=utf-8',
        };
      }

      case 'predictivo_csv': {
        const content = scoreTelefonoExport.buildPredictivoPipe(items);
        return {
          buffer: Buffer.from(content, 'utf-8'),
          filename: `${baseName}_PREDICTIVO.csv`,
          contentType: 'text/csv; charset=utf-8',
        };
      }

      case 'ivr_csv': {
        const content = scoreTelefonoExport.buildIvrCsv(items);
        return {
          buffer: Buffer.from(content, 'utf-8'),
          filename: `${baseName}_IVR.csv`,
          contentType: 'text/csv; charset=utf-8',
        };
      }

      case 'ivr_xlsx': {
        const buffer = await scoreTelefonoExport.buildIvrExcelBuffer(items);
        return {
          buffer,
          filename: `${baseName}_IVR.xlsx`,
          contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        };
      }

      case 'xlsx':
      default: {
        const buffer = await scoreTelefonoExport.buildAnaliticoExcelBuffer(items);
        return {
          buffer,
          filename: `${baseName}_ANALITICO.xlsx`,
          contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        };
      }
    }
  }
}