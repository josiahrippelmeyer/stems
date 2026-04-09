import Link from "next/link";
import { recipes, getRecipeCost } from "@/lib/mock-data";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(amount);
}

export default function RecipesPage() {
  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Recipes</h1>
          <p className="text-sm text-zinc-400 mt-0.5">{recipes.length} saved recipes</p>
        </div>
        <button className="bg-zinc-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors">
          + New Recipe
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {recipes.map((recipe) => {
          const cost = getRecipeCost(recipe);

          return (
            <Link
              key={recipe.id}
              href={`/recipes/${recipe.id}`}
              className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-5 py-4 hover:border-zinc-300 hover:shadow-sm transition-all"
            >
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm">{recipe.name}</div>
                <div className="text-xs text-zinc-400 mt-0.5">{recipe.description}</div>
              </div>
              <div className="text-right flex-shrink-0 ml-6">
                <div className="text-xs text-zinc-400">{recipe.components.length} components</div>
                <div className="text-sm font-semibold mt-0.5">{formatCurrency(cost)}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
