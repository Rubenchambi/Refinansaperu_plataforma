import {
  CarteraOption,
  PaginatedScoreContacto,
  ScoreContactoFilters,
  ScoreContactoResumen,
  ScoreTelefonoContactoItem,
} from './score-telefono.entity';

export interface IScoreTelefonoRepository {
  getCarterasDisponibles(allowedCarteraIds: number[] | null): Promise<CarteraOption[]>;
  findContactoPaginated(filters: ScoreContactoFilters): Promise<PaginatedScoreContacto>;
  findContactoAllForExport(
    filters: Omit<ScoreContactoFilters, 'page' | 'limit'>
  ): Promise<ScoreTelefonoContactoItem[]>;
  getContactoResumen(
    filters: Omit<ScoreContactoFilters, 'page' | 'limit'>
  ): Promise<ScoreContactoResumen>;
}