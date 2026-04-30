import { getMarkups } from "@/lib/db/queries";
import { MarkupsForm } from "@/app/_components/markups-form";

export default async function SettingsPage() {
  const markups = await getMarkups();

  const order = ["flowers", "greenery", "hardgoods", "rentals", "fee"];
  const sorted = [...markups].sort(
    (a, b) => order.indexOf(a.category) - order.indexOf(b.category)
  );

  return (
    <div className="px-8 py-8 max-w-xl">
      <h1 className="text-xl font-bold tracking-tight">Settings</h1>

      <section className="mt-8">
        <h2 className="text-sm font-semibold mb-1">Category Markups</h2>
        <p className="text-xs text-zinc-400 mb-4">
          Cost multipliers applied to each category when pricing recipes.
        </p>
        <MarkupsForm markups={sorted} />
      </section>
    </div>
  );
}
