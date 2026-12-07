import Image from 'next/image'
import {
  User, Sword, Gem, BarChart3, Info, Star, ArrowRight, Shield, RefreshCw,
  Plus, X, Trash2, ExternalLink, Pencil, Users, Search, Settings, Globe,
  Home, Skull, Cake, Calendar, Landmark, FlaskConical, Hammer, Package,
  Sparkles, Coffee, ChevronLeft, ChevronRight, ChevronDown, Menu, Copy, ArrowUp,
  Hexagon, Download,
} from 'lucide-react'

export interface IconProps {
  size?: number
  className?: string
  style?: React.CSSProperties
  strokeWidth?: number
}

export function CharacterIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <User size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function WeaponIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Sword size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function SwordIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Sword size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function ArtifactIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Gem size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function TierListIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <BarChart3 size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function AboutIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Info size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function StarIcon({ size = 14, className, style }: IconProps) {
  return <Star size={size} className={className} style={style} fill="currentColor" stroke="none" aria-hidden="true" />
}

export function ArrowRightIcon({ size = 16, className, style, strokeWidth = 2 }: IconProps) {
  return <ArrowRight size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function ShieldIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Shield size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function RefreshIcon({ size = 16, className, style, strokeWidth = 2 }: IconProps) {
  return <RefreshCw size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function PlusIcon({ size = 16, className, style, strokeWidth = 2.5 }: IconProps) {
  return <Plus size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function XIcon({ size = 16, className, style, strokeWidth = 2.5 }: IconProps) {
  return <X size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function TrashIcon({ size = 16, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Trash2 size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function ExternalLinkIcon({ size = 14, className, style, strokeWidth = 2 }: IconProps) {
  return <ExternalLink size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function EditIcon({ size = 16, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Pencil size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function UsersIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Users size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function SearchIcon({ size = 16, className, style, strokeWidth = 2 }: IconProps) {
  return <Search size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function SettingsIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Settings size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function GlobeIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Globe size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function HomeIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Home size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function GemIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Gem size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function SkullIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Skull size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function CakeIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Cake size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function CalendarIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Calendar size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function DomainIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Landmark size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function FlaskIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <FlaskConical size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function HammerIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Hammer size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function BoxIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Package size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function SparkleIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Sparkles size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function KofiIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Coffee size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function ChevronLeftIcon({ size = 20, className, style, strokeWidth = 2 }: IconProps) {
  return <ChevronLeft size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function ChevronRightIcon({ size = 20, className, style, strokeWidth = 2 }: IconProps) {
  return <ChevronRight size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}
export function ChevronDownIcon({ size = 20, className, style, strokeWidth = 2 }: IconProps) {
  return <ChevronDown size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function MenuIcon({ size = 20, className, style, strokeWidth = 2 }: IconProps) {
  return <Menu size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function CopyIcon({ size = 16, className, style, strokeWidth = 2 }: IconProps) {
  return <Copy size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function ArrowUpIcon({ size = 16, className, style, strokeWidth = 2 }: IconProps) {
  return <ArrowUp size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

// GitHub brand logo — no lucide equivalent, kept as custom SVG
export function GithubIcon({ size = 20, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" className={className} style={style} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  )
}

export function HexagonIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Hexagon size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function DownloadIcon({ size = 20, className, style, strokeWidth = 1.75 }: IconProps) {
  return <Download size={size} className={className} style={style} strokeWidth={strokeWidth} aria-hidden="true" />
}

// ── Custom icons with no lucide equivalent ───────────────────────────────────

// Brand logo — unique Teyvat Archive path
export function BookIcon({ size = 20, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style} aria-hidden="true">
      <path vectorEffect="non-scaling-stroke" d="M8.7455 5.58183L57.4444 3.08446C58.4486 3.03296 59.3914 3.56922 59.8604 4.45871L94.8345 70.7889C95.6629 72.36 94.6944 74.2789 92.9384 74.5457L91.3642 74.7848M8.7455 5.58183L45.5366 81.7459M8.7455 5.58183C4.914 8.95194 3.12569 11.2339 1.38666 15.5582C1.13154 16.1926 1.15846 16.9044 1.4406 17.5273L35.2093 92.0733M45.5366 81.7459C41.8005 84.2576 36.9964 89.3401 35.2093 92.0733M45.5366 81.7459L91.3642 74.7848M35.2093 92.0733C35.5719 92.5851 35.7416 93.449 38.6963 92.7187L87.6065 83.7089C87.7027 83.6912 87.7971 83.6646 87.8884 83.6295C88.7282 83.3062 89.1299 82.3489 88.7724 81.5231L87.7511 79.1641M91.3642 74.7848C89.1643 76.8707 88.0371 78.2559 87.3359 80.1092C86.9692 81.0785 86.1815 81.8594 85.1602 82.0352C66.9484 85.1707 54.7296 87.6026 36.1403 90.7823" />
    </svg>
  )
}

const KNOWN_ELEMENTS = ['Pyro', 'Hydro', 'Anemo', 'Geo', 'Electro', 'Cryo', 'Dendro']

// Element icons use the official game sprites
export function ElementIcon({ element, size = 18, className, style }: { element: string } & IconProps) {
  if (KNOWN_ELEMENTS.includes(element)) {
    return (
      <Image
        src={`/icons/elements/Element_${element}.svg`}
        alt={element}
        width={size}
        height={size}
        className={className}
        style={style}
        aria-hidden="true"
      />
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} style={style}>
      <circle cx="12" cy="12" r="7" fill="currentColor" />
    </svg>
  )
}

// Mora icon uses the in-game asset image
export function MoraIcon({ size = 16, className, style }: IconProps) {
  return (
    <Image
      src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/images/items/mora.webp`}
      alt="Mora"
      width={size}
      height={size}
      className={className}
      style={{ borderRadius: 2, ...style }}
      aria-hidden="true"
    />
  )
}

