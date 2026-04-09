"use client";

type EventFormProps = {
  action: (formData: FormData) => Promise<void>;
  defaultValues?: {
    id?: string;
    name?: string;
    date?: string;
    location?: string | null;
    plannerName?: string | null;
    status?: string;
  };
  submitLabel: string;
  onCancel?: () => void;
};

export function EventForm({ action, defaultValues, submitLabel, onCancel }: EventFormProps) {
  return (
    <form action={action} className="space-y-4">
      {defaultValues?.id && <input type="hidden" name="id" value={defaultValues.id} />}

      <div>
        <label htmlFor="name" className="block text-xs font-medium text-zinc-500 mb-1">
          Event Name *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          defaultValue={defaultValues?.name ?? ""}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
          placeholder="e.g., Smith Wedding"
        />
      </div>

      <div>
        <label htmlFor="date" className="block text-xs font-medium text-zinc-500 mb-1">
          Date *
        </label>
        <input
          type="date"
          id="date"
          name="date"
          required
          defaultValue={defaultValues?.date ?? ""}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
        />
      </div>

      <div>
        <label htmlFor="location" className="block text-xs font-medium text-zinc-500 mb-1">
          Location
        </label>
        <input
          type="text"
          id="location"
          name="location"
          defaultValue={defaultValues?.location ?? ""}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
          placeholder="e.g., The Fig House, Los Angeles"
        />
      </div>

      <div>
        <label htmlFor="plannerName" className="block text-xs font-medium text-zinc-500 mb-1">
          Wedding Planner
        </label>
        <input
          type="text"
          id="plannerName"
          name="plannerName"
          defaultValue={defaultValues?.plannerName ?? ""}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
          placeholder="e.g., Lisa Chen"
        />
      </div>

      <div>
        <label htmlFor="status" className="block text-xs font-medium text-zinc-500 mb-1">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={defaultValues?.status ?? "draft"}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300"
        >
          <option value="draft">Draft</option>
          <option value="proposal-sent">Proposal Sent</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-sm font-medium px-4 py-2 rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-50 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
