import { ChampionshipsService } from '@/championships/championships-service/championships-service';
import { ChampionshipsTable } from '@/championships/championships-table/championships-table';
import { DRAFT_TAG } from '@/shared/constants/tags';
import { GlobalLoader } from '@/shared/services/global-loader/global-loader';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FieldTree, form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { TuiButton, TuiCell, TuiInput, TuiNotificationService, TuiTitle } from '@taiga-ui/core';
import { TuiSwitch } from '@taiga-ui/kit';
import { TuiForm, TuiHeader } from '@taiga-ui/layout';
import CsvExporter from '../csv-exporter';

type FormModel = {
  championshipIds: number[];
  filename: string;
  withDrivers: boolean;
  withTrackMods: boolean;
};

const EMPTY_FORM: FormModel = {
  championshipIds: [],
  filename: 'race_pace_custom_championships',
  withDrivers: true,
  withTrackMods: false,
};

@Component({
  selector: 'app-export-page',
  templateUrl: './export-page.html',
  styleUrl: './export-page.css',
  imports: [
    ChampionshipsTable,
    FormRoot,
    FormField,
    RouterLink,
    TuiButton,
    TuiCell,
    TuiForm,
    TuiHeader,
    TuiInput,
    TuiSwitch,
    TuiTitle,
  ],
})
export class ExportPage {
  private readonly csvExporter = inject(CsvExporter);
  private readonly notifications = inject(TuiNotificationService);
  private readonly globalLoader = inject(GlobalLoader);
  private readonly championshipService = inject(ChampionshipsService);

  protected readonly championships = toSignal(
    this.championshipService.getExportableChampionships(),
    { initialValue: [] },
  );

  private readonly formValue = signal<FormModel>(EMPTY_FORM);

  protected readonly form = form(
    this.formValue,
    (schemaPath) => {
      required(schemaPath.championshipIds);
      minLength(schemaPath.championshipIds, 1);
      required(schemaPath.filename);
    },
    {
      submission: {
        action: (fieldTree) => this.export(fieldTree),
      },
    },
  );

  protected readonly excludedTags = [DRAFT_TAG];

  protected selectChampionships(ids: number[]) {
    this.form.championshipIds().controlValue.set(ids);
  }

  protected async export(fieldTree: FieldTree<FormModel>): Promise<void> {
    this.globalLoader.showLoader('Exporting championships...');
    try {
      await this.csvExporter.downloadCsvsZip(fieldTree().value());
    } catch (error) {
      this.displayError(error as Error);
    } finally {
      this.globalLoader.hideLoader();
    }
  }

  private displayError(error: Error): void {
    console.error('Error exporting data:', error);
    this.notifications
      .open(error.message, {
        label: 'Error exporting data',
        appearance: 'negative',
        autoClose: 0,
        closable: true,
      })
      .subscribe();
  }
}
