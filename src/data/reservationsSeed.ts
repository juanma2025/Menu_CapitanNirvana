import type { Reservation } from '../types';
import { addDays, toYMD } from '../utils/formatters';

export function buildReservationsSeed(): Reservation[] {
  const today = new Date();
  const todayYMD = toYMD(today);
  const tomorrowYMD = toYMD(addDays(today, 1));
  const inTwoDaysYMD = toYMD(addDays(today, 2));

  return [
    {
      code: 'CN-2041',
      date: todayYMD,
      time: '8:00 PM',
      guests: 4,
      zone: 'Zona Escenario',
      occasion: 'Parche Rockero',
      name: 'Andrés Vallejo',
      phone: '312 456 7890',
      notes: 'Mesa cerca al escenario · Tostón Amigos y Pecera Green Day',
      status: 'confirmada',
      createdAt: new Date(today.getTime() - 1000 * 60 * 180).toISOString(),
    },
    {
      code: 'CN-2042',
      date: tomorrowYMD,
      time: '7:30 PM',
      guests: 6,
      zone: 'Mesa VIP / Grupo',
      occasion: 'Cumpleaños',
      name: 'Sofía Benavides',
      phone: '300 987 6543',
      notes: 'Celebración cumpleaños rockero · Picada del Capitán',
      status: 'confirmada',
      createdAt: new Date(today.getTime() - 1000 * 60 * 90).toISOString(),
    },
    {
      code: 'CN-2043',
      date: todayYMD,
      time: '12:30 PM',
      guests: 2,
      zone: 'Salón Principal',
      occasion: 'Almuerzo',
      name: 'Carlos Santander',
      phone: '315 221 9044',
      notes: 'Almuerzo con tiquetera',
      status: 'pendiente',
      createdAt: new Date(today.getTime() - 1000 * 60 * 35).toISOString(),
    },
    {
      code: 'CN-2044',
      date: inTwoDaysYMD,
      time: '9:00 PM',
      guests: 3,
      zone: 'Barra Rock',
      occasion: 'Parche Rockero',
      name: 'Valentina Eraso',
      phone: '320 654 1122',
      notes: 'Cervezas artesanales nariñenses y Stones Burger',
      status: 'confirmada',
      createdAt: new Date(today.getTime() - 1000 * 60 * 15).toISOString(),
    },
  ];
}
