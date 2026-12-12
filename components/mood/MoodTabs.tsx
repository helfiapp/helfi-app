'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Cog6ToothIcon } from '@heroicons/react/24/outline'

export default function MoodTabs() {
  const pathname = usePathname()
  return (
    <nav aria-label="Mood diary" className="max-w-3xl mx-auto px-3 sm:px-4 pt-4 flex items-center gap-2">
      <div className="grid grid-cols-3 rounded-2xl bg-[#E6EFE9] dark:bg-gray-800 p-1 flex-1">
        {[['/mood', 'Check-in'], ['/mood/history', 'History'], ['/mood/journal', 'Journal']].map(([href, label]) => (
          <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
            className="flex items-center justify-center rounded-xl min-h-11 whitespace-nowrap text-sm font-semibold text-[#49655A] dark:text-gray-200 aria-[current=page]:bg-white aria-[current=page]:text-[#267245] hover:text-[#267245] dark:hover:text-green-400">
            {label}
          </Link>
        ))}
      </div>
      <Link href="/mood/preferences" aria-label="Mood preferences" aria-current={pathname === '/mood/preferences' ? 'page' : undefined}
        className="grid place-items-center bg-white rounded-2xl h-12 w-12 text-[#267245] hover:bg-green-50 aria-[current=page]:bg-[#267245] aria-[current=page]:text-white">
        <Cog6ToothIcon className="w-6 h-6" />
      </Link>
    </nav>
  )
}
