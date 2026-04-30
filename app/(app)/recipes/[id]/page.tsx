import Link from "next/link";
import { recipes } from "@/lib/mock-data";
import { notFound } from "next/navigation";

export default async function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipe = recipes.find((r) => r.id === id);

  if (!recipe) notFound();

  return (
    <div className="px-8 py-8 max-w-3xl">
      <Link href="/recipes" className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors">
        &larr; Back to recipes
      </Link>
      <h1 className="text-xl font-bold tracking-tight mt-4">{recipe.name}</h1>
      <p className="text-sm text-zinc-400 mt-1">{recipe.description}</p>
      <div className="mt-8 rounded-lg border border-zinc-200 bg-zinc-50 px-6 py-10 text-center text-sm text-zinc-400">
        Recipe details coming soon
      </div>
    </div>
  );
}
