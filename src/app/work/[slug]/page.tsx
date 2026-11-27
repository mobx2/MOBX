import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyView } from "@/components/CaseStudyView";
import { getCaseStudyBySlug, getPrimaryProjects } from "@/data/caseStudies";

export function generateStaticParams() {
  return getPrimaryProjects().map((project) => ({
    slug: project.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getCaseStudyBySlug(slug);
  if (!data) {
    return {
      title: "Project Not Found | Ibraheem Shaheen (MOBX)",
    };
  }

  return {
    title: `${data.project.title} | Case Study | Ibraheem Shaheen (MOBX)`,
    description: data.study.leadStatement,
    openGraph: {
      title: `${data.project.title} | Ibraheem Shaheen (MOBX)`,
      description: data.study.leadStatement,
      images: data.project.coverImage ? [data.project.coverImage] : undefined,
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getCaseStudyBySlug(slug);
  if (!data) {
    notFound();
  }

  return (
    <CaseStudyView
      project={data.project}
      study={data.study}
      nextProject={data.nextProject}
    />
  );
}
