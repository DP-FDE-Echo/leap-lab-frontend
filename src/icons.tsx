import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>

function I(props: P) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props} />
}

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
      <path d="M16 48h32" stroke="#2F3B58" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M20 48V34c0-7 6-11 12-11" stroke="#2F3B58" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="34" cy="18" r="6.2" stroke="#2F3B58" strokeWidth="3.4" />
      <path d="M39 22.5 48 32" stroke="#2F3B58" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M46 30c4.5 1 7 4.2 7 8.5V44" stroke="#2F3B58" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M39 52h14l-2.2-9h-9.6L39 52Z" fill="#3F49D5" />
      <circle cx="46" cy="47.2" r="1.7" fill="#fff" />
    </svg>
  )
}

export const IconOverview = (p: P) => <I {...p}><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" /></I>
export const IconFlask = (p: P) => <I {...p}><path d="M9 3h6M10 3v6L5 19a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 19l-5-10V3" /><path d="M8.2 14h7.6" /></I>
export const IconStation = (p: P) => <I {...p}><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M8 9h8M8 13h5" /></I>
export const IconFlow = (p: P) => <I {...p}><circle cx="6" cy="7" r="2" /><circle cx="18" cy="7" r="2" /><circle cx="12" cy="17" r="2" /><path d="M8 7h8M7.2 8.6 10.6 15M16.8 8.6 13.4 15" /></I>
export const IconProject = (p: P) => <I {...p}><path d="M4 7h6l2 2h8v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Z" /></I>
export const IconUsers = (p: P) => <I {...p}><circle cx="9" cy="8" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><circle cx="17" cy="9" r="2.2" /><path d="M16 19a4.5 4.5 0 0 0 4.5-4" /></I>
export const IconLogout = (p: P) => <I {...p}><path d="M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4" /><path d="M14 12H8M14 12l-2.5-2.5M14 12l-2.5 2.5" /><path d="M16 5h2a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-2" /></I>
export const IconSearch = (p: P) => <I {...p}><circle cx="11" cy="11" r="6" /><path d="m20 20-3.5-3.5" /></I>
export const IconEye = (p: P) => <I {...p}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></I>
export const IconEyeOff = (p: P) => <I {...p}><path d="M3 3l18 18M10.6 10.6A2.5 2.5 0 0 0 12 14.5a2.5 2.5 0 0 0 2.4-1.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3.2 3.8M6.1 6.1C3.7 7.8 2 12 2 12s3.5 7 10 7c1.4 0 2.7-.3 3.9-.8" /></I>
export const IconCopy = (p: P) => <I {...p}><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M5 15V6a1 1 0 0 1 1-1h9" /></I>
export const IconPlus = (p: P) => <I {...p}><path d="M12 5v14M5 12h14" /></I>
export const IconHome = (p: P) => <I {...p}><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-8Z" /></I>
export const IconClock = (p: P) => <I {...p}><circle cx="12" cy="12" r="8" /><path d="M12 8v5l3 2" /></I>
export const IconCube = (p: P) => <I {...p}><path d="M12 3 20 7.5v9L12 21 4 16.5v-9L12 3Z" /><path d="M12 12 20 7.5M12 12v9M12 12 4 7.5" /></I>
export const IconDrop = (p: P) => <I {...p}><path d="M12 3s6 7 6 11a6 6 0 1 1-12 0c0-4 6-11 6-11Z" /></I>
export const IconGear = (p: P) => <I {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></I>
export const IconTrash = (p: P) => <I {...p}><path d="M5 7h14M9 7V5h6v2M8 7l1 12h6l1-12" /></I>
export const IconEdit = (p: P) => <I {...p}><path d="M4 20h4L19 9l-4-4L4 16v4Z" /></I>
export const IconHistory = (p: P) => <I {...p}><path d="M4 12a8 8 0 1 0 2.3-5.6" /><path d="M4 5v4h4M12 8v5l3 2" /></I>
export const IconSplit = (p: P) => <I {...p}><path d="M8 4v6a4 4 0 0 0 4 4h0a4 4 0 0 0 4-4V4" /><path d="M12 14v6" /></I>
export const IconCheck = (p: P) => <I {...p}><path d="m5 12 5 5 9-10" /></I>
