interface LogoProps {
  variant?: 'full' | 'icon'
  height?: number
}

export default function Logo({ variant = 'full', height = 32 }: LogoProps) {
  const src = variant === 'icon' ? '/icon_logo_mobivexa.svg' : '/logo_mobivexa.svg'
  return <img src={src} alt="Mobivexa" height={height} style={{ display: 'block' }} />
}
