import { CarRepository } from '@/db/car-repository';
import { ChampionshipRepository } from '@/db/championship-repository';
import { DriverRepository } from '@/db/driver-repository';
import { TeamRepository } from '@/db/team-repository';
import { computed, inject, resource, Service, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { form } from '@angular/forms/signals';
import { TeamStatsMapper, TeamWithStats } from '../team-stats-mapper/team-stats-mapper';

type FiltersModel = {
  name: string;
  tag: string;
  championshipsCount: number | null;
  carsCount: number | null;
  driversCount: number | null;
  startYear: number | null;
  endYear: number | null;
};

const EMPTY_FILTERS: FiltersModel = {
  name: '',
  tag: '',
  championshipsCount: null,
  carsCount: null,
  driversCount: null,
  startYear: null,
  endYear: null,
};

@Service({ autoProvided: false })
export class TeamsListFilters {
  private readonly teamRepository = inject(TeamRepository);
  private readonly championshipRepository = inject(ChampionshipRepository);
  private readonly carRepository = inject(CarRepository);
  private readonly driverRepository = inject(DriverRepository);
  private readonly teamStatsMapper = inject(TeamStatsMapper);

  private readonly cars = resource({
    loader: () => this.carRepository.getAllCars(),
    defaultValue: [],
  });
  private readonly championships = toSignal(this.championshipRepository.getAllChampionships(), {
    initialValue: [],
  });
  private readonly drivers = toSignal(this.driverRepository.getAllDrivers(), {
    initialValue: [],
  });
  private readonly teams = toSignal(this.teamRepository.getAllTeams(), { initialValue: [] });

  protected readonly teamsWithStats = computed(() =>
    this.teams().map((team) =>
      this.teamStatsMapper.getTeamWithStats(
        team,
        this.cars.value(),
        this.championships(),
        this.drivers(),
      ),
    ),
  );

  readonly tagsOptions = computed(() => {
    const tagsSet = new Set<string>();
    this.teamsWithStats()
      .flatMap((team) => Array.from(team.tags))
      .filter((tag) => tag?.length)
      .forEach((tag) => tagsSet.add(tag));
    return Array.from(tagsSet).toSorted();
  });

  readonly startYearOptions = computed(() => {
    const yearsSet = new Set<number>();
    this.teamsWithStats()
      .map((team) => team.startYear)
      .filter((year) => year !== null)
      .forEach((year) => yearsSet.add(year));
    return Array.from(yearsSet).toSorted();
  });

  readonly endYearOptions = computed(() => {
    const yearsSet = new Set<number>();
    this.teamsWithStats()
      .map((team) => team.endYear)
      .filter((year) => year !== null)
      .forEach((year) => yearsSet.add(year));
    return Array.from(yearsSet).toSorted();
  });

  private readonly filtersModel = signal<FiltersModel>(EMPTY_FILTERS);

  readonly form = form(this.filtersModel);

  readonly filteredTeams = computed(() =>
    this.applyFilters(this.teamsWithStats(), this.filtersModel()),
  );

  private applyFilters(teams: TeamWithStats[], filters: FiltersModel): TeamWithStats[] {
    let filtered = [...teams];

    const nameFilter = filters.name || '';
    const tagFilter = filters.tag || '';
    const championshipsCountFilter = filters.championshipsCount;
    const carsCountFilter = filters.carsCount;
    const driversCountFilter = filters.driversCount;
    const startYearFilter = filters.startYear;
    const endYearFilter = filters.endYear;

    if (nameFilter?.length > 0) {
      filtered = filtered.filter((team) =>
        team.name.toLowerCase().includes(nameFilter.toLowerCase()),
      );
    }
    if (tagFilter?.length > 0) {
      filtered = filtered.filter((team) => team.tags.has(tagFilter));
    }
    if (championshipsCountFilter !== null) {
      filtered = filtered.filter((team) => team.championshipsCount === championshipsCountFilter);
    }
    if (carsCountFilter !== null) {
      filtered = filtered.filter((team) => team.carsCount === carsCountFilter);
    }
    if (driversCountFilter !== null) {
      filtered = filtered.filter((team) => team.driversCount === driversCountFilter);
    }
    if (startYearFilter !== null) {
      filtered = filtered.filter((team) => team.startYear === startYearFilter);
    }
    if (endYearFilter !== null) {
      filtered = filtered.filter((team) => team.endYear === endYearFilter);
    }

    return filtered;
  }
}
