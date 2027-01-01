import { Component, ElementRef, OnInit, inject, input, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import type { PageInput } from '../../../core/content/page.model';
import type { ApiError } from '../../../core/http/error.interceptor';
import { ToastService } from '../../../core/ui/toast.service';
import { ArticleBodyComponent } from '../../../shared/components/article-body/article-body.component';
import { AdminPageApi } from '../data-access/admin-page.api';

@Component({
  imports: [ReactiveFormsModule, RouterLink, ArticleBodyComponent],
  host: { '(window:beforeunload)': 'warnUnsaved($event)', '(window:keydown.control.s)': 'shortcut($event)' },
  template: `
    <a routerLink="/admin" class="inline-flex min-h-11 items-center text-sm font-semibold text-teal-700 dark:text-teal-300">All pages</a>
    <h1 class="mb-4 text-3xl font-bold">{{ id() ? 'Edit page' : 'New page' }}</h1>
    <div class="mb-4 grid grid-cols-2 gap-2 lg:hidden">
      <button type="button" [class]="preview() ? 'btn-quiet' : 'btn-primary'" [attr.aria-pressed]="!preview()" (click)="preview.set(false)">Edit</button>
      <button type="button" [class]="preview() ? 'btn-primary' : 'btn-quiet'" [attr.aria-pressed]="preview()" (click)="preview.set(true)">Preview</button>
    </div>

    <form [formGroup]="form" (ngSubmit)="save()" class="grid gap-6 lg:grid-cols-2">
      <div class="flex-col gap-4 lg:flex" [class.flex]="!preview()" [class.hidden]="preview()">
        <label class="label">Title <input formControlName="title" class="field" maxlength="160" /></label>
        <label class="label">Address (slug) <input formControlName="slug" class="field" maxlength="80" /></label>
        <label class="label">Short summary <textarea formControlName="summary" rows="3" class="field" maxlength="400"></textarea></label>
        <div class="flex flex-wrap items-end gap-4">
          <label class="label">Order <input type="number" min="0" formControlName="order" class="field" /></label>
          <label class="flex min-h-11 items-center gap-2"><input type="checkbox" formControlName="isPublished" class="size-5" /> Published</label>
        </div>

        <fieldset class="card">
          <legend class="px-1 text-sm font-semibold">Cover photo</legend>
          @if (form.controls.coverUrl.value; as url) {
            <img [src]="url" alt="Current cover" class="mb-3 max-h-40 rounded-lg" />
            <label class="label mb-3">Photo description (for screen readers) <input formControlName="coverAlt" class="field" /></label>
            <button type="button" class="btn-danger" (click)="removeCover()">Remove photo</button>
          }
          <label class="label mt-3">Upload photo (JPG, PNG, WebP, max 4 MB)
            <input type="file" accept="image/jpeg,image/png,image/webp" class="field" [disabled]="busy()" (change)="upload($event, 'cover')" />
          </label>
        </fieldset>

        <div class="flex flex-wrap gap-2" role="toolbar" aria-label="Text formatting">
          @for (tool of tools; track tool.label) {
            <button type="button" class="btn-quiet text-sm" (click)="insert(tool.before, tool.after)">{{ tool.label }}</button>
          }
        </div>
        <label class="label">Text
          <textarea #body formControlName="body" rows="22" class="field font-mono text-sm"></textarea>
        </label>
        <p class="text-sm text-slate-600">“Section” starts a new card on the website; “Subsection” is a heading inside it. Ctrl+S saves.</p>
        <label class="label">Add a photo inside the text
          <input type="file" accept="image/jpeg,image/png,image/webp" class="field" [disabled]="busy()" (change)="upload($event, 'body')" />
        </label>
      </div>

      <section aria-label="Preview" class="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:sticky lg:top-4 lg:block lg:max-h-[80vh] lg:overflow-y-auto" [class.hidden]="!preview()">
        <p class="text-sm font-semibold text-slate-600">Preview</p>
        <h2 class="text-2xl font-bold">{{ values().title }}</h2>
        <app-article-body [markdown]="values().body ?? ''" />
      </section>

      <div class="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50 py-3 lg:col-span-2">
        <button type="submit" class="btn-primary" [disabled]="busy()">{{ busy() ? 'Working…' : 'Save' }}</button>
        @if (values() && form.dirty) {
          <p class="text-sm font-semibold text-amber-800 dark:text-amber-200">Unsaved changes</p>
        }
      </div>
    </form>
  `,
})
export class PageEditorPage implements OnInit {
  /** Route parameter; absent for a new page. */
  readonly id = input<string>();

  private readonly api = inject(AdminPageApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly bodyField = viewChild.required<ElementRef<HTMLTextAreaElement>>('body');
  private version = 0;

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', Validators.required],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(-[a-z0-9]+)*$/)]],
    summary: '',
    body: '',
    coverUrl: '',
    coverAlt: '',
    order: [0, [Validators.required, Validators.min(0)]],
    isPublished: true,
  });
  protected readonly values = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  protected readonly busy = signal(false);
  protected readonly preview = signal(false);
  protected readonly tools = [
    { label: 'Section', before: '\n## ', after: '' },
    { label: 'Subsection', before: '\n### ', after: '' },
    { label: 'List item', before: '\n- ', after: '' },
    { label: 'Important note', before: '\n> Important: ', after: '' },
    { label: 'Bold', before: '**', after: '**' },
  ];

  async ngOnInit(): Promise<void> {
    const id = this.id();
    if (!id) return;
    await this.run(async () => {
      const page = await firstValueFrom(this.api.get(id));
      this.version = page.__v;
      this.form.reset({ ...page, coverUrl: page.coverImage?.url ?? '', coverAlt: page.coverImage?.alt ?? '' });
      // The home page address is what the site loads; keep it fixed.
      if (page.slug === 'home') this.form.controls.slug.disable();
    });
  }

  protected async save(): Promise<void> {
    if (this.form.invalid) {
      this.toast.error('Enter a title and an address using lowercase letters, numbers and dashes.');
      return;
    }
    const { coverUrl, coverAlt, ...fields } = this.form.getRawValue();
    const page: PageInput = { ...fields, coverImage: coverUrl ? { url: coverUrl, alt: coverAlt } : null };
    const id = this.id();
    await this.run(async () => {
      const saved = await firstValueFrom(
        id ? this.api.update(id, { ...page, version: this.version }) : this.api.create(page),
      );
      this.version = saved.__v;
      this.form.markAsPristine();
      this.toast.success('Saved. The website shows the new version.');
      if (!id) await this.router.navigate(['/admin/pages', saved._id]);
    });
  }

  protected async upload(event: Event, target: 'cover' | 'body'): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      this.toast.error('The photo is larger than 4 MB.');
      return;
    }
    await this.run(async () => {
      const { url } = await firstValueFrom(this.api.upload(file));
      if (target === 'cover') {
        this.form.patchValue({ coverUrl: url });
      } else {
        const text = this.form.controls.body.value;
        const at = this.bodyField().nativeElement.selectionStart;
        const alt = file.name.replace(/\.[^.]+$/, '').replace(/[[\]]/g, '');
        this.form.patchValue({ body: `${text.slice(0, at)}\n\n![${alt}](${url})\n\n${text.slice(at)}` });
      }
      this.form.markAsDirty();
      this.toast.success('Photo added. Press Save to publish it.');
    });
    input.value = '';
  }

  /** Wraps the selected text, or inserts at the cursor. */
  protected insert(before: string, after: string): void {
    const area = this.bodyField().nativeElement;
    area.setRangeText(before + area.value.slice(area.selectionStart, area.selectionEnd) + after, area.selectionStart, area.selectionEnd, 'end');
    this.form.patchValue({ body: area.value });
    this.form.markAsDirty();
    area.focus();
  }

  protected shortcut(event: Event): void {
    event.preventDefault();
    if (!this.busy()) void this.save();
  }

  protected removeCover(): void {
    this.form.patchValue({ coverUrl: '', coverAlt: '' });
    this.form.markAsDirty();
  }

  protected warnUnsaved(event: BeforeUnloadEvent): void {
    if (this.form.dirty) event.preventDefault();
  }

  canLeave(): boolean {
    return !this.form.dirty || confirm('Leave without saving your changes?');
  }

  private async run(task: () => Promise<void>): Promise<void> {
    this.busy.set(true);
    try {
      await task();
    } catch (error) {
      this.toast.error((error as ApiError).message);
    } finally {
      this.busy.set(false);
    }
  }
}
