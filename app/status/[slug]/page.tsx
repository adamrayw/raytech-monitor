import PublicStatusPageClient from '@/components/public-status-page'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return {
    title: `Status — ${slug} | Raytech Monitor`,
    robots: {
      index: false,
      follow: false,
    },
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <PublicStatusPageClient slug={slug} />
}
