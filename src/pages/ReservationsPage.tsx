import { ReservationsContent } from '../components/reservations/ReservationsDrawer';

export function ReservationsPage() {
  return (
    <main className="relative z-10 max-w-3xl mx-auto px-3 sm:px-6 pt-6 pb-12">
      <div className="cn-card rounded-3xl overflow-hidden flex flex-col">
        <div className="relative z-10 p-5 sm:p-6 border-b border-white/14">
          <h1 className="font-rock text-3xl sm:text-4xl tracking-wide text-white leading-none">
            RESERVAS DE MESA
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300 mt-1.5">
            Elige fecha, franja horaria y zona en Capitán Nirvana · C.C. Galerías Local 215
          </p>
        </div>
        <div className="relative z-10">
          <ReservationsContent initialTab="new" />
        </div>
      </div>
    </main>
  );
}
