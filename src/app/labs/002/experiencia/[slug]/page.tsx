"use client";

import { useRouter } from "next/navigation";
import { use } from "react";
import { notFound } from "next/navigation";
import { NovaExperienceDetail } from "@/components/labs/002/experience-detail";
import { getExperienceBySlug } from "@/components/labs/002/data";
import { useFavoritesOptional } from "@/components/labs/002/favorites-context";
import { hasInAppHistory } from "@/components/labs/002/nav-history";

export default function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const favorites = useFavoritesOptional();
  const experience = getExperienceBySlug(slug);

  if (!experience) {
    notFound();
  }

  return (
    <NovaExperienceDetail
      experience={experience}
      favorited={favorites?.isFavorite(experience.id) ?? false}
      onToggleFavorite={() => favorites?.toggleFavorite(experience.id)}
      onBack={() => {
        // Opened straight from a shared link there's nothing to go back to
        // inside the app — land on the feed instead of leaving the site.
        if (hasInAppHistory()) router.back();
        else router.push("/labs/002/experiencia/inicio");
      }}
    />
  );
}
