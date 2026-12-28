import { Team } from '@/shared/models/team';
import { computed, Service, signal } from '@angular/core';
import { form } from '@angular/forms/signals';

export type TeamWithConflict = Team & { conflict?: Team };

type FiltersModel = {
  name: string;
  driver_loyalty: number | null;
  expectation_level: number | null;
  performance_rating: number | null;
  engineering_weight: number | null;
  engineering_drag: number | null;
  engineering_power: number | null;
};

const EMPTY_FILTERS: FiltersModel = {
  name: '',
  driver_loyalty: null,
  expectation_level: null,
  performance_rating: null,
  engineering_weight: null,
  engineering_drag: null,
  engineering_power: null,
};

@Service({ autoProvided: false })
export class TeamsTableFilters {
  readonly teams = signal<TeamWithConflict[]>([]);

  private readonly filters = signal<FiltersModel>(EMPTY_FILTERS);

  readonly form = form(this.filters);

  readonly filteredTeams = computed<TeamWithConflict[]>(() =>
    this.applyFilters(this.teams(), this.filters()),
  );

  private applyFilters(teams: Team[], filters: FiltersModel): Team[] {
    let filtered = [...teams];

    const nameFilter = filters.name || '';
    const driverLoyaltyFilter = filters.driver_loyalty;
    const expectationLevelFilter = filters.expectation_level;
    const performanceRatingFilter = filters.performance_rating;
    const engineeringWeightFilter = filters.engineering_weight;
    const engineeringDragFilter = filters.engineering_drag;
    const engineeringPowerFilter = filters.engineering_power;

    if (nameFilter?.length > 0) {
      filtered = filtered.filter((team) =>
        team.name.toLowerCase().includes(nameFilter.toLowerCase()),
      );
    }
    if (driverLoyaltyFilter !== null) {
      filtered = filtered.filter((team) => team.driver_loyalty === driverLoyaltyFilter);
    }
    if (expectationLevelFilter !== null) {
      filtered = filtered.filter((team) => team.expectation_level === expectationLevelFilter);
    }
    if (performanceRatingFilter !== null) {
      filtered = filtered.filter((team) => team.performance_rating === performanceRatingFilter);
    }
    if (engineeringWeightFilter !== null) {
      filtered = filtered.filter((team) => team.engineering_weight === engineeringWeightFilter);
    }
    if (engineeringDragFilter !== null) {
      filtered = filtered.filter((team) => team.engineering_drag === engineeringDragFilter);
    }
    if (engineeringPowerFilter !== null) {
      filtered = filtered.filter((team) => team.engineering_power === engineeringPowerFilter);
    }

    return filtered;
  }
}
