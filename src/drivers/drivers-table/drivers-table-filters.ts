import { Driver } from '@/shared/models/driver';
import { computed, Service, signal } from '@angular/core';
import { form } from '@angular/forms/signals';

type FiltersModel = {
  name: string;
  surname: string;
  championshipName: string;
  category: string;
  teamName: string;
  endYear: number | null;
  elo: number | null;
};

const EMPTY_MODEL: FiltersModel = {
  name: '',
  surname: '',
  championshipName: '',
  category: '',
  teamName: '',
  endYear: null,
  elo: null,
};

@Service({ autoProvided: false })
export class DriversTableFilters {
  readonly drivers = signal<Driver[]>([]);

  readonly championshipOptions = computed(() => {
    const championshipsSet = new Set<string>();
    this.drivers()
      .map((driver) => driver.championship_name)
      .filter((championshipName) => championshipName?.length)
      .forEach((championshipName) => championshipsSet.add(championshipName));
    return Array.from(championshipsSet).toSorted();
  });

  readonly categoryOptions = computed(() => {
    const categoriesSet = new Set<string>();
    this.drivers()
      .map((driver) => driver.category)
      .filter((category) => category?.length)
      .forEach((category) => categoriesSet.add(category));
    return Array.from(categoriesSet).toSorted();
  });

  readonly teamOptions = computed(() => {
    const teamsSet = new Set<string>();
    this.drivers()
      .map((driver) => driver.team_name)
      .filter((teamName) => teamName?.length)
      .forEach((teamName) => teamsSet.add(teamName));
    return Array.from(teamsSet).toSorted();
  });

  readonly endYearOptions = computed(() => {
    const endYearsSet = new Set<number>();
    this.drivers()
      .map((driver) => driver.end_year)
      .filter((endYear) => endYear !== null)
      .forEach((endYear) => endYearsSet.add(endYear));

    return Array.from(endYearsSet).toSorted();
  });

  private readonly filters = signal<FiltersModel>(EMPTY_MODEL);

  readonly form = form(this.filters);

  readonly filteredDrivers = computed(() => this.applyFilters(this.drivers(), this.filters()));

  private applyFilters(drivers: Driver[], filters: FiltersModel): Driver[] {
    let filtered = [...drivers];

    const nameFilter = filters.name || '';
    const surnameFilter = filters.surname || '';
    const championshipNameFilter = filters.championshipName || '';
    const categoryFilter = filters.category || '';
    const teamNameFilter = filters.teamName || '';
    const endYearFilter = filters.endYear;
    const eloFilter = filters.elo;

    if (nameFilter?.length > 0) {
      filtered = filtered.filter((driver) =>
        driver.name.toLowerCase().includes(nameFilter.toLowerCase()),
      );
    }

    if (surnameFilter?.length > 0) {
      filtered = filtered.filter((driver) =>
        driver.surname.toLowerCase().includes(surnameFilter.toLowerCase()),
      );
    }

    if (championshipNameFilter?.length > 0) {
      filtered = filtered.filter((driver) => driver.championship_name === championshipNameFilter);
    }

    if (categoryFilter?.length > 0) {
      filtered = filtered.filter((driver) => driver.category === categoryFilter);
    }

    if (teamNameFilter?.length > 0) {
      filtered = filtered.filter((driver) => driver.team_name === teamNameFilter);
    }

    if (endYearFilter !== null) {
      filtered = filtered.filter((driver) => driver.end_year === endYearFilter);
    }

    if (eloFilter !== null) {
      filtered = filtered.filter((driver) => driver.elo.toString().includes(eloFilter.toString()));
    }

    return filtered;
  }
}
