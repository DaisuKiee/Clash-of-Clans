import { Shield, Youtube, Twitter, ExternalLink } from 'lucide-react';

const COC_FOOTER_CSS = `
.coc-footer {
  position: relative;
  background:
    linear-gradient(180deg, rgba(255,215,0,.1), transparent 14%),
    repeating-linear-gradient(90deg, rgba(0,0,0,.08) 0 2px, transparent 2px 7px),
    linear-gradient(180deg, #4a3418 0%, #38260f 55%, #2b1810 100%);
  border-top: 4px solid #ffd700;
  box-shadow: 0 -4px 0 #8a6a1f, inset 0 2px 0 rgba(255,237,78,.35);
}
.coc-footer::before {
  content: '';
  position: absolute; left: 0; right: 0; top: 4px; height: 8px;
  background-image: radial-gradient(circle, #ffe14e 0 2px, #b8860b 2px 3px, transparent 3px);
  background-size: 34px 8px; background-repeat: repeat-x;
  opacity: .5; pointer-events: none;
}
.coc-foot-social {
  display: inline-flex; align-items: center; justify-content: center;
  width: 40px; height: 40px; border-radius: 10px;
  color: #ffe0a3; border: 2px solid #241705;
  background: linear-gradient(180deg, #5a4018, #38260f);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.15), 0 2px 0 #241705;
  transition: all .15s;
}
.coc-foot-social:hover { color: #ffd700; filter: brightness(1.15); transform: translateY(-1px); }
`;

function Footer() {
  const year = new Date().getFullYear();

  const socials = [
    { href: 'https://www.youtube.com/@clashofclans', label: 'YouTube', icon: Youtube },
    { href: 'https://twitter.com/ClashofClans', label: 'X / Twitter', icon: Twitter },
    { href: 'https://supercell.com/en/games/clashofclans/', label: 'Official site', icon: ExternalLink },
  ];

  return (
    <footer className="coc-footer text-coc-cream">
      <style>{COC_FOOTER_CSS}</style>
      <div className="container mx-auto px-4 py-8">
        {/* top row: brand + socials */}
        <div className="flex flex-col md:flex-row gap-6 items-center md:justify-between">
          {/* brand */}
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-coc-wood-dark border-2 border-coc-gold shadow-coc">
              <Shield className="w-6 h-6 text-coc-gold" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <p className="font-bold text-coc-gold tracking-wide">Always Filipino</p>
              <p className="text-xs uppercase tracking-[0.18em] text-coc-cream/70">Clan Network</p>
            </div>
          </div>

          {/* socials */}
          <div className="flex gap-3">
            {socials.map((s) => {
              const Icon = s.icon;
              return (
                <a
                  key={s.href}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="coc-foot-social"
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>

        {/* divider */}
        <div className="my-6 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,215,0,.4), transparent)' }} />

        {/* legal */}
        <div className="text-center space-y-1">
          <p className="font-semibold text-coc-cream">
            Always Filipino Clan Network &copy; {year}
          </p>
          <p className="text-xs text-coc-cream/60 max-w-2xl mx-auto">
            This material is unofficial and is not endorsed by Supercell. For more information see{' '}
            <a
              href="https://supercell.com/en/fan-content-policy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-coc-gold hover:underline font-semibold"
            >
              Supercell&apos;s Fan Content Policy
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
