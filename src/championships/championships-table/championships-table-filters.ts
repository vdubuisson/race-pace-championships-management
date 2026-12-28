import { Championship } from '@/shared/models/championship';
import { computed, Service, signal } from '@angular/core';
import { form } from '@angular/forms/signals';

export type ChampionshipWithConflict = Championship & { conflict?: Championship };

type FiltersModel = {
  name: string;
  category: string;
  startYear: number | null;
  endYear: number | null;
  prestige: number | null;
  eventsCount: number | null;
  tag: string;
  defaultIncluded: boolean;
};

const EMPTY_FILTERS: FiltersModel = {
  name: '',
  category: '',
  startYear: null,
  endYear: null,
  prestige: null,
  eventsCount: null,
  tag: '',
  defaultIncluded: false,
};

@Service({ autoProvided: false })
export class ChampionshipsTableFilters {
  readonly championships = signal<ChampionshipWithConflict[]>([]);

  readonly categoriesOptions = computed(() => {
    const categoriesSet = new Set<string>();
    this.championships()
      .flatMap((championship) => championship.categories)
      .forEach((cat) => categoriesSet.add(cat));
    return Array.from(categoriesSet).toSorted();
  });

  readonly tagsOptions = computed(() => {
    const tagsSet = new Set<string>();
    this.championships()
      .flatMap((championship) => championship.tags)
      .filter((tag) => tag?.length)
      .forEach((tag) => tagsSet.add(tag));
    return Array.from(tagsSet).toSorted();
  });

  readonly startYearOptions = computed(() => {
    const yearsSet = new Set<number>();
    this.championships()
      .map((championship) => championship.start_year)
      .filter((year) => year !== null)
      .forEach((year) => yearsSet.add(year));
    return Array.from(yearsSet).toSorted();
  });

  readonly endYearOptions = computed(() => {
    const yearsSet = new Set<number>();
    this.championships()
      .map((championship) => championship.end_year)
      .filter((year) => year !== null)
      .forEach((year) => yearsSet.add(year));
    return Array.from(yearsSet).toSorted();
  });

  private readonly filters = signal<FiltersModel>(EMPTY_FILTERS);

  readonly form = form(this.filters);

  readonly filteredChampionships = computed<ChampionshipWithConflict[]>(() =>
    this.applyFilters(this.championships(), this.filters()),
  );

  private applyFilters(championships: Championship[], filters: FiltersModel): Championship[] {
    let filtered = [...championships];
    const nameFilter = filters.name || '';
    const categoryFilter = filters.category || '';
    const tagFilter = filters.tag || '';
    const startYearFilter = filters.startYear;
    const endYearFilter = filters.endYear;
    const prestigeFilter = filters.prestige;
    const eventsCountFilter = filters.eventsCount;
    const defaultIncludedFilter = filters.defaultIncluded;

    if (nameFilter?.length > 0) {
      filtered = filtered.filter((championship) =>
        championship.name.toLowerCase().includes(nameFilter.toLowerCase()),
      );
    }
    if (categoryFilter?.length > 0) {
      filtered = filtered.filter((championship) =>
        championship.categories.includes(categoryFilter),
      );
    }
    if (startYearFilter !== null) {
      filtered = filtered.filter((championship) => championship.start_year === startYearFilter);
    }
    if (endYearFilter !== null) {
      filtered = filtered.filter((championship) => championship.end_year === endYearFilter);
    }
    if (prestigeFilter !== null) {
      filtered = filtered.filter((championship) => championship.prestige === prestigeFilter);
    }
    if (eventsCountFilter !== null) {
      filtered = filtered.filter((championship) => championship.events_count === eventsCountFilter);
    }
    if (tagFilter?.length > 0) {
      filtered = filtered.filter((championship) =>
        championship.tags.some((tag) => tag === tagFilter),
      );
    }
    if (defaultIncludedFilter) {
      filtered = filtered.filter((championship) => championship.default_included);
    }
    return filtered;
  }
}
