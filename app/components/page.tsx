import { getComponents } from "@/lib/db/queries";
import { ComponentsTable } from "@/app/_components/components-table";

export default async function ComponentsPage() {
  const components = await getComponents();

  return (
    <div className="px-8 py-8 max-w-5xl">
      <ComponentsTable components={components} />
    </div>
  );
}
