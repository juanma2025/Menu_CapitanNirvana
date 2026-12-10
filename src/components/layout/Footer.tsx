import { Clock, Lock, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '../icons/RockIcons';

export function Footer() {
  const { siteConfig, openReservationsDrawer } = useApp();

  return (
    <footer className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 pb-10 pt-4">
      <div className="cn-card rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Column 1: Brand Identity */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group cursor-pointer">
              <div className="w-12 h-12 rounded-2xl bg-[#060608] border border-white/18 p-1 overflow-hidden shadow-lg shrink-0 group-hover:border-[#ff1f32]/60 transition-colors">
                <img
                  src={siteConfig.logoUrl}
                  alt={`Logo oficial ${siteConfig.brandName}`}
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
              <div>
                <div className="font-rock text-xl tracking-wider text-white leading-none">
                  {siteConfig.brandName}
                </div>
                <p className="text-xs text-zinc-400 mt-1">Bar Restaurante · Pasto</p>
              </div>
            </Link>
            <p className="text-sm font-medium text-zinc-200 italic">
              “{siteConfig.slogan}”
            </p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Desde {siteConfig.established.toLowerCase()} · Pasto, Nariño. Gastronomía de autor,
              parrilla, coctelería nocturna y cultura rock en un solo escenario.
            </p>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="space-y-3.5">
            <h3 className="font-rock text-sm tracking-widest text-white">
              NAVEGACIÓN RÁPIDA
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-300">
              <li>
                <Link
                  to="/"
                  className="hover:text-white transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  Inicio
                </Link>
              </li>
              <li>
                <Link
                  to="/carta"
                  className="hover:text-white transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  Carta Digital QR
                </Link>
              </li>
              <li>
                <Link
                  to="/carta?cat=almuerzos"
                  className="hover:text-white transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  Almuerzos &amp; Tiquetera
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openReservationsDrawer('new')}
                  className="hover:text-white transition-colors inline-flex items-center gap-2 cursor-pointer text-left"
                >
                  Reservar Mesa
                </button>
              </li>
              <li className="pt-1.5">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                  <span>Panel Admin</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Location & Hours */}
          <div className="space-y-3.5">
            <h3 className="font-rock text-sm tracking-widest text-white">
              UBICACIÓN Y HORARIOS
            </h3>
            <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#ff2e3f] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-white">{siteConfig.address}</div>
                  <div className="text-zinc-400">{siteConfig.localInfo}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-white">Almuerzos Lun – Sáb</div>
                  <div className="text-zinc-400">
                    Desde las 12:00 PM · Servicio de Tiquetera
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${siteConfig.phone.replace(/[^0-9+]/g, '')}`}
                  className="tabular-nums hover:text-white transition-colors"
                >
                  Tel: {siteConfig.phone}
                </a>
              </div>
            </div>
          </div>

          {/* Column 4: Interactive Social Capsules */}
          <div className="space-y-3.5">
            <h3 className="font-rock text-sm tracking-widest text-white">
              CONECTA CON NOSOTROS
            </h3>
            <div className="flex flex-col gap-2">
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cn-press cursor-pointer flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border border-white/15 bg-white/[0.05] text-xs font-semibold text-zinc-200 hover:border-[#ff1f32]/70 hover:bg-[#ff1f32]/15 hover:text-white hover:shadow-[0_0_20px_rgba(255,31,50,0.22)] transition-all"
              >
                <InstagramIcon className="w-4 h-4 text-[#ff2e3f] shrink-0" />
                <span className="truncate">{siteConfig.instagram}</span>
              </a>

              <a
                href={siteConfig.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cn-press cursor-pointer flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border border-white/15 bg-white/[0.05] text-xs font-semibold text-zinc-200 hover:border-[#ff1f32]/70 hover:bg-[#ff1f32]/15 hover:text-white hover:shadow-[0_0_20px_rgba(255,31,50,0.22)] transition-all"
              >
                <FacebookIcon className="w-4 h-4 text-[#ff2e3f] shrink-0" />
                <span className="truncate">{siteConfig.facebook}</span>
              </a>

              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cn-press cursor-pointer flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border border-white/15 bg-white/[0.05] text-xs font-semibold text-zinc-200 hover:border-[#ff1f32]/70 hover:bg-[#ff1f32]/15 hover:text-white hover:shadow-[0_0_20px_rgba(255,31,50,0.22)] transition-all"
              >
                <WhatsAppIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="tabular-nums truncate">WhatsApp {siteConfig.whatsapp}</span>
              </a>

              <a
                href={siteConfig.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cn-press cursor-pointer flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border border-white/15 bg-white/[0.05] text-xs font-semibold text-zinc-200 hover:border-[#ff1f32]/70 hover:bg-[#ff1f32]/15 hover:text-white hover:shadow-[0_0_20px_rgba(255,31,50,0.22)] transition-all"
              >
                <MapPin className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                <span className="truncate">Cómo llegar · C.C. Galerías</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="relative z-10 mt-8 pt-5 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-400">
          <p>© 2026 Capitán Nirvana Bar Restaurante · Todos los derechos reservados</p>
          <p className="text-zinc-500">Pasto, Nariño · Colombia</p>
        </div>
      </div>
    </footer>
  );
}
