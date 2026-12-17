'use client';

import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '@/app/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import Papa from 'papaparse';

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';

import itLocale from '@fullcalendar/core/locales/it';
import { useRef } from 'react';

const GOOGLE_SHEET_CSV =
  'https://docs.google.com/spreadsheets/d/1vJ_w31uFtdzalNQEZlJAQMTHsTIvR5tUMBHNouI-Mck/export?format=csv&gid=0';
const OPERATORI_CSV =
  'https://docs.google.com/spreadsheets/d/1qOrQqu7a6YLMzb4XLEBaPBhRMFPc305UnufzZ4V3mNM/export?format=csv&gid=0';
  const APPOINTMENTS_CSV =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vR2pcPyjSYFcjpU8AJeCpm1MUSV9xhU450VPzpldmKcH5x-hKPxcUWpEZ-WaIi9H7n8crHNr01HdsM_/pub?gid=1468271223&single=true&output=csv';
  const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbx6NlG_V32p8gZxCdBpQPS5iac1ubW1ZHKdX8wRGzyRzstDPWu-N57nYubv0SuowN8/exec';
const CHIUSURE_CSV =
  'https://docs.google.com/spreadsheets/d/1fam0KPqdH7SXj-m2BQT3Rzb-gAlP1XJu7VaC66SzEhQ/export?format=csv&gid=0';

const sportelli: any = {
  Bolzaneto: {
    weekday: 1,
    day: 'Lunedì',
    start: '09:00',
    end: '13:00',
    address: 'Via Pastorino, 8',
  },

  ValBisagno: {
    weekday: 2,
    day: 'Martedì',
    start: '09:30',
    end: '13:00',
    address:
      "Piazza Unità d'Italia (presso uffici Arte)",
  },

  'Posta Vecchia': {
    weekday: 2,
    day: 'Martedì',
    start: '12:30',
    end: '17:00',
    address: 'Via della Posta Vecchia, 10r',
  },

  Sampierdarena: {
    weekday: 3,
    day: 'Mercoledì',
    start: '09:00',
    end: '14:00',
    address: 'Via Sampierdarena, 34',
  },

  'Prà': {
    weekday: 3,
    day: 'Mercoledì',
    start: '13:00',
    end: '17:00',
    address: 'Via Cravasco 32',
  },

  'Prè': {
    weekday: 5,
    day: 'Venerdì',
    start: '09:00',
    end: '13:00',
    address: 'Via Prè, 151 rosso',
  },

  Chiostro: {
    weekday: 4,
    day: 'Giovedì',
    start: '09:00',
    end: '14:30',
    address:
      'Via Santa Maria di Castello, 33',
  },
};

const festivita: any = {
  '2026-01-01': 'Capodanno',
  '2026-01-06': 'Epifania',
  '2026-04-06': 'Pasquetta',
  '2026-04-25': 'Liberazione',
  '2026-05-01': 'Festa del Lavoro',
  '2026-06-02': 'Festa della Repubblica',
  '2026-08-15': 'Ferragosto',
  '2026-11-01': 'Ognissanti',
  '2026-12-08': 'Immacolata',
  '2026-12-25': 'Natale',
  '2026-12-26': 'Santo Stefano',
};

function formatDate(date: Date) {
  const day = String(
    date.getDate()
  ).padStart(2, '0');

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
}
  function formatDateLong(date: Date) {
  return date.toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}
function formatISO(date: Date) {
  const day = String(
    date.getDate()
  ).padStart(2, '0');

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const year =
    date.getFullYear();

  return `${year}-${month}-${day}`;
}


function generateSlots(
  sportello: string,
  dataSelezionata?: Date | null
) {
  switch (sportello) {
    case 'Bolzaneto':
      return [
        '09:00 - 09:45',
        '09:45 - 10:30',
        '10:30 - 11:15',
        '11:15 - 12:00',
        '12:00 - 12:45',
      ];

    case 'ValBisagno':
      return [
        '09:30 - 10:15',
        '10:15 - 11:00',
        '11:00 - 11:45',
        '11:45 - 12:30',
      ];

    case 'Posta Vecchia':
      return [
        '12:30 - 13:15',
        '13:15 - 14:00',
        '14:00 - 14:45',
        '14:45 - 15:30',
        '15:30 - 16:15',
        '16:15 - 17:00',
      ];

    case 'Sampierdarena':
      return [
        '09:00 - 09:45',
        '09:45 - 10:30',
        '10:30 - 11:15',
        '11:15 - 12:00',
        '12:00 - 12:45',
        '12:45 - 13:30',
      ];

    
    case 'Prà': {
      const dataInizioNuovoOrario =
        new Date(2026, 10, 4);

      const dataInizioOrarioDicembre =
        new Date(2026, 11, 23);

      if (dataSelezionata) {
        const dataConfronto =
          new Date(dataSelezionata);

        dataConfronto.setHours(0, 0, 0, 0);

        // Orari precedenti al 4 novembre 2026
        if (
          dataConfronto <
          dataInizioNuovoOrario
        ) {
          return [
            '09:00 - 09:45',
            '09:45 - 10:30',
            '10:30 - 11:15',
            '11:15 - 12:00',
            '12:00 - 12:45',
          ];
        }

        // Orari validi dal 4 novembre al 22 dicembre 2026
        if (
          dataConfronto <
          dataInizioOrarioDicembre
        ) {
          return [
            '13:00 - 13:45',
            '13:45 - 14:30',
            '14:30 - 15:15',
            '15:15 - 16:00',
            '16:00 - 16:45',
          ];
        }
      }

      // Nuovi orari dal 23 dicembre 2026
      return [
        '13:00 - 13:40',
        '13:40 - 14:10',
        '14:10 - 14:40',
        '15:00 - 15:45',
        '15:45 - 16:30',
      ];
    }


    case 'Prè':
      return [
        '09:00 - 09:45',
        '09:45 - 10:30',
        '10:30 - 11:15',
        '11:15 - 12:00',
        '12:00 - 12:45',
      ];

    case 'Chiostro':
      return [
        '09:00 - 09:45',
        '09:45 - 10:30',
        '10:30 - 11:15',
        '11:15 - 12:00',
        '12:00 - 12:45',
        '12:45 - 13:30',
        '13:30 - 14:15',
      ];

    default:
      return [];
  }
}


export default function Home() {
  console.log('HOME CARICATA');

const router = useRouter();

const handleLogout = async () => {
  await signOut(auth);
  router.replace('/login');
};

const [utenteLoggato, setUtenteLoggato] =
  useState('');

const [ruoloUtente, setRuoloUtente] =
  useState('');

useEffect(() => {
  const unsubscribe = onAuthStateChanged(
    auth,
    (user) => {
      if (user?.email) {
        setUtenteLoggato(user.email);
      }
    }
  );

  return () => unsubscribe();
}, []);

useEffect(() => {
  if (!utenteLoggato) return;

  Papa.parse(OPERATORI_CSV, {
    download: true,
    header: true,
    complete: (results: any) => {
      console.log('OPERATORI CSV', results.data);
      
      const operatore = (results.data || []).find(
        (row: any) =>
          row.EMAIL?.trim().toLowerCase() ===
          utenteLoggato.trim().toLowerCase()
      );

      if (operatore) {
        setRuoloUtente(
          operatore.RUOLO?.trim() || ''
        );
      }
    },
  });
}, [utenteLoggato]);

const calendarRef = useRef<any>(null);
  const [
    selectedSportello,
    setSelectedSportello,] = 
    useState('Bolzaneto');

  const [selectedDate, setSelectedDate] =
    useState<any>(null);

  const [appointments, setAppointments] =
    useState<any>({});

const [chiusure, setChiusure] =
  useState<any[]>([]);

    const [utenti, setUtenti] =
  useState<any[]>([]);

  const [selectedSlot, setSelectedSlot] =
    useState<string | null>(null);

  const [selectedBooking, setSelectedBooking] =
    useState<any>(null);

  const [editingBooking, setEditingBooking] =
    useState<any>(null);

  const [searchUser, setSearchUser] =
    useState('');

  const [showHistoryModal, setShowHistoryModal] =
    useState(false);

  const [historySearch, setHistorySearch] =
    useState('');

  const [error, setError] = useState('');

  const [phoneError, setPhoneError] =
    useState('');

  const [utenteBloccato, setUtenteBloccato] =
  useState(false);

  const [repeatWeeks, setRepeatWeeks] =
    useState(1);

  const [formData, setFormData] = useState({
    
    
    nome: '',
    cognome: '',
    telefono: '',
    email: '',
    intervento: '',
  });

  const currentSportello =
    sportelli[selectedSportello];

const sportelliDelGiorno =
  selectedDate
    ? Object.keys(sportelli).filter(
        (s) =>
          sportelli[s].weekday ===
          selectedDate.getDay()
      )
    : [];

const chiusuraGiorno =
  selectedDate
    ? chiusure.find(
        (c) =>
          c.DATA ===
            formatISO(selectedDate) &&
          c.SPORTELLO ===
            selectedSportello
      )
    : null;

  const slots = generateSlots(
  selectedSportello,
  selectedDate
);
const isPastDate = (date: Date) => {
  const oggi = new Date();
  oggi.setHours(0, 0, 0, 0);

  const d = new Date(date);
  d.setHours(0, 0, 0, 0);

  return d < oggi;
};
  const today = new Date();

  const isSelectedDate = (
    date: Date
  ) => {
    if (!selectedDate) return false;

    return (
      formatISO(date) ===
      formatISO(selectedDate)
    );
  };

  const getFirstAvailableDate = (
    sportello: any
  ) => {
    const date = new Date();

    for (let i = 0; i < 365; i++) {
      const weekday =
        date.getDay();

      const iso =
        formatISO(date);

      if (
         weekday !== 0 &&
         weekday !== 6 &&
        weekday ===
          sportello.weekday &&
        !festivita[iso] &&
        date >= today
      ) {
        return new Date(date);
      }

      date.setDate(date.getDate() + 1);
    }
  };

useEffect(() => {
  if (selectedDate) return;

  const firstDate =
    getFirstAvailableDate(
      currentSportello
    );

  setSelectedDate(firstDate);
}, [selectedSportello]);

  
  useEffect(() => {console.log('USEEFFECT PARTITO');
    Papa.parse(GOOGLE_SHEET_CSV, {
      download: true,
      header: true,
      complete: (results: any) => {
        console.log('CSV CARICATO', results);
  console.log('RISULTATI CSV', results);

  const elenco = (results.data || []).map((row: any) => ({
    nome: row.NOME || '',
    cognome: row.COGNOME || '',
    telefono: row.TELEFONO || '',
    email: row.EMAIL || '',
    bloccato: String(row.BLOCCATO || '').trim().toUpperCase() === 'SI',
  }));

  console.log('ELENCO UTENTI', elenco);

  setUtenti(elenco);
},
    });
  }, []);
useEffect(() => {
Papa.parse(
  `${APPOINTMENTS_CSV}&t=${Date.now()}`,
{
    download: true,
    header: true,
    complete: (results: any) => {
      console.log(
        'APPUNTAMENTI CSV',
        results
      );

      console.log(
  "PRIMA RIGA APPUNTAMENTI:",
  results.data[0]
);

console.log(
  "COLONNE CSV:",
  results.meta.fields
);

      const loadedAppointments: any = {};

      console.log(
  "RESET APPUNTAMENTI"
);

      (results.data || []).forEach(
        (row: any) => {
          const stato =
  String(row.STATO || '')
    .trim()
    .toUpperCase();

console.log(
  "CONTROLLO STATO:",
  row,
  stato
);

if (
  stato === "CANCELLATO" ||
  stato === "CANCELLED"
) {
  return;
}

          if (
            !row.DATA ||
            !row.ORA
          ) {
            return;
          }

          const data = new Date(
            row.DATA
          );

          const giorno =
            formatDate(data);

          const key =
            `${row.SPORTELLO}-${giorno}-${row.ORA}`;

          loadedAppointments[key] = {
            nome: row.NOME,
            cognome: row.COGNOME,
            telefono: row.TELEFONO,
            email: row.EMAIL,
            intervento:
              row.INTERVENTO,
            prenotatoDa:
              row.OPERATORE,
              sportello: row.SPORTELLO,
          };
        }
      );

      console.log(
        'APPOINTMENTS CARICATI',
        loadedAppointments
      );

console.log(
  "FINALE DA CARICARE:",
  loadedAppointments
);

      setAppointments(
        loadedAppointments
      );
    },
  });
}, []);
useEffect(() => {
  Papa.parse(CHIUSURE_CSV, {
    download: true,
    header: true,
    complete: (results: any) => {
      console.log(
        'CHIUSURE CARICATE',
        results.data
      );

      setChiusure(
        results.data || []
      );
    },
  });
}, []);
const filteredUsers = utenti.filter(
    (utente) =>
      `${utente.nome} ${utente.cognome}`
        .toLowerCase()
        .includes(searchUser.toLowerCase())
  );

  const normalizeText = (text: string) =>
    String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();

  const historyAppointments = Object.entries(
    appointments
  )
    .map(([key, booking]: [string, any]) => {
      const match = key.match(
        /^(.+)-(\d{2}-\d{2}-\d{4})-(.+)$/
      );

      if (!match) return null;

      const sportello = match[1];
      const dateString = match[2];
      const slot = match[3];

      const [
        giorno,
        mese,
        anno,
      ] = dateString.split('-').map(Number);

      const [
        ora,
        minuti,
      ] = slot
        .split(' - ')[0]
        .split(':')
        .map(Number);

      const date = new Date(
        anno,
        mese - 1,
        giorno,
        ora,
        minuti
      );

      return {
        key,
        booking,
        sportello,
        dateString,
        slot,
        date,
      };
    })
    .filter(Boolean) as any[];

  const searchedHistoryAppointments =
    historySearch.trim()
      ? historyAppointments
          .filter((item: any) => {
            const nomeCompleto =
              `${item.booking.nome || ''} ${
                item.booking.cognome || ''
              }`;

            return normalizeText(
              nomeCompleto
            ).includes(
              normalizeText(historySearch)
            );
          })
          .sort(
            (a: any, b: any) =>
              a.date.getTime() -
              b.date.getTime()
          )
      : [];

  const nowForHistory = new Date();

  const pastHistoryAppointments =
    searchedHistoryAppointments.filter(
      (item: any) =>
        item.date.getTime() <
        nowForHistory.getTime()
    );

  const futureHistoryAppointments =
    searchedHistoryAppointments
      .filter(
        (item: any) =>
          item.date.getTime() >=
          nowForHistory.getTime()
      )
      .sort(
        (a: any, b: any) =>
          a.date.getTime() -
          b.date.getTime()
      );

 const selectUser = (utente: any) => {
  setFormData({
    ...formData,
    nome: utente.nome,
    cognome: utente.cognome,
    telefono: utente.telefono,
    email: utente.email,
  });

  setUtenteBloccato(
    utente.bloccato === true
  );

  setSearchUser('');
};

  const handlePhoneChange = (
    value: string
  ) => {
    const hasLetters = /[a-zA-Z]/.test(
      value
    );

    if (hasLetters) {
      setPhoneError(
        'Nel numero di telefono puoi inserire solo numeri'
      );
    } else {
      setPhoneError('');
    }

    const onlyNumbers =
      value.replace(/\D/g, '');

    setFormData({
      ...formData,
      telefono: onlyNumbers,
    });
  };

  const saveAppointment = () => {

    if (
      utenteBloccato &&
      ruoloUtente !== 'ADMIN'
    ) {
      return;
    }

    if (
      utenteBloccato &&
      ruoloUtente === 'ADMIN'
    ) {
      const conferma =
        window.confirm(
          'Attenzione: stai salvando un appuntamento con un utente bloccato. Proseguire?'
        );

      if (!conferma) {
        return;
      }
    }
    if (
      !formData.nome ||
      !formData.cognome ||
      !formData.telefono ||
      !formData.email ||
      !formData.intervento
    ) {
      setError(
        'Compila tutti i campi obbligatori'
      );

      return;
    }

    if (phoneError) {
      return;
    }

    const updatedAppointments = {
      ...appointments,
    };

    for (
      let i = 0;
      i < repeatWeeks;
      i++
    ) {
      const repeatDate =
        new Date(selectedDate);

      repeatDate.setDate(
        repeatDate.getDate() + i * 7
      );

      const key =
        `${selectedSportello}-${formatDate(
          repeatDate
        )}-${selectedSlot}`;

      updatedAppointments[key] = {
        ...formData,
        prenotatoDa:
          utenteLoggato,
      };
    }

    setAppointments(
      updatedAppointments
    );
    fetch(APPS_SCRIPT_URL, {
  method: 'POST',
  mode: 'no-cors',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    data: formatISO(selectedDate),
    ora: selectedSlot,
    nome: formData.nome,
    cognome: formData.cognome,
    telefono: formData.telefono,
    email: formData.email,
    intervento: formData.intervento,
    operatore: utenteLoggato,
    sportello: selectedSportello,
  }),
});
    setEditingBooking(null);
    
    setSelectedSlot(null);

    setFormData({
      nome: '',
      cognome: '',
      telefono: '',
      email: '',
      intervento: '',
    });

    setRepeatWeeks(1);

    setError('');

    setPhoneError('');
  };


  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 p-8">

<div className="flex justify-between items-center mb-4">

<div className="text-sm font-semibold">
  <div>
    Operatore: {utenteLoggato || 'non rilevato'}
  </div>
  <div>
    Ruolo: {ruoloUtente || 'non rilevato'}
  </div>
</div>

  <button
    onClick={handleLogout}
    className="bg-red-500 text-white px-4 py-2 rounded-xl font-bold"
  >
    Logout
  </button>

</div>

      <div className="max-w-7xl mx-auto">

<div className="relative flex items-center justify-center mb-8">

  {/* LOGO SINISTRA */}
  <img
    src="/Logo.png"
    alt="Logo"
    className="w-32 h-32 absolute left-0 object-contain"
  />

  {/* TITOLO CENTRATO */}
  <h1 className="text-5xl font-bold text-center">
    Agenda Sportello Digitale
  </h1>

</div>

        <div className="grid md:grid-cols-3 gap-4 mb-10">

          {Object.keys(sportelli).map(
            (sportello) => (
              <button
                key={sportello}
onClick={() => {
  setSelectedSportello(sportello);

  const firstDate =
    getFirstAvailableDate(
      sportelli[sportello]
    );

  setSelectedDate(firstDate);
}}
                className={`p-5 rounded-3xl text-left transition-all shadow-lg border-2 ${
                  selectedSportello ===
                  sportello
                    ? 'bg-blue-500 text-white border-blue-500 scale-105'
                    : 'bg-white hover:bg-blue-100 border-transparent'
                }`}
              >
                <div className="text-2xl font-bold">
                  {sportello}
                </div>

                <div className="mt-2">
                  {
                    sportelli[sportello]
                      .day
                  }{' '}
                  •{' '}
                  {
                    sportello === 'ValBisagno'
                    ? '09:00'
                    : sportelli[sportello]
                      .start
                  }{' '}
                  -{' '}
                  {
                    sportelli[sportello]
                      .end
                  }
                </div>

                <div className="mt-2 text-sm">
                  📍{' '}
                  {
                    sportelli[sportello]
                      .address
                  }
                </div>
              </button>
            )
          )}
        </div>

        {/* RICERCA STORICO APPUNTAMENTI */}

        <div className="mb-10 bg-white rounded-3xl p-5 shadow-xl">
          <div className="flex items-center justify-between gap-4 flex-wrap">

            <div>
              <div className="text-xl font-bold">
                🔎 Ricerca appuntamenti
              </div>

              <div className="text-gray-600 mt-1">
                Cerca lo storico di un utente e verifica
                eventuali appuntamenti futuri.
              </div>
            </div>

            <button
              onClick={() => {
                setHistorySearch('');
                setShowHistoryModal(true);
              }}
              className="bg-indigo-500 hover:bg-indigo-600 text-white px-5 py-3 rounded-xl font-bold shadow"
            >
              🔎 Cerca storico appuntamenti
            </button>

          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">

        </div>

        <div className="grid lg:grid-cols-2 gap-8">

          <div className="bg-white rounded-3xl p-6 shadow-xl">
 
 <div className="flex justify-end mb-4">
    <button
      onClick={() => {
        const api = calendarRef.current?.getApi?.();
        if (!api) return;

        const today = new Date();

        api.gotoDate(today);
        setSelectedDate(today);

        const weekday = today.getDay();

const sportelliTrovati =
  Object.keys(sportelli).filter(
    (s) =>
      sportelli[s].weekday === weekday
  );

if (sportelliTrovati.length > 0) {
  setSelectedSportello(
    sportelliTrovati[0]
  );
}
      }}
      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl font-bold"
    >
      Oggi
    </button>
  </div>

            <FullCalendar
            ref={calendarRef}
  plugins={[
    dayGridPlugin,
    interactionPlugin,
  ]}
  initialView="dayGridMonth"
  locale={itLocale}
  height="auto"
  
  initialDate={selectedDate}

headerToolbar={{
  left: '',
  center: 'title',
  right: 'prev,next'
}}

customButtons={{
  today: {
    text: 'Oggi',
    click: () => {
      const oggi = new Date();
  const api = calendarRef.current?.getApi?.();
  if (api) {
    api.gotoDate(oggi);
  }

  setSelectedDate(oggi);
  
      const weekday = oggi.getDay();

      const sportelloTrovato = Object.keys(sportelli).find(
        (s) => sportelli[s].weekday === weekday
      );

      if (sportelloTrovato) {
        setSelectedSportello(sportelloTrovato);
      }

      setSelectedDate(oggi);
      
      // 👇 QUESTO È IL FIX VISIVO
  setTimeout(() => {
    const cells = document.querySelectorAll('.fc-daygrid-day');

    cells.forEach((cell: any) => {
      const dateStr = cell.getAttribute('data-date');

      if (!dateStr) return;

      const cellDate = new Date(dateStr);
      cellDate.setHours(0, 0, 0, 0);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (cellDate.getTime() === today.getTime()) {
        cell.classList.add('bg-blue-500');
        cell.classList.add('text-white');
      }
    });
  }, 50);

    }
  }
}}

  dateClick={(info) => {
    const clickedDate = info.date;

    const weekday = clickedDate.getDay();

    if (
  weekday === 0 ||
  weekday === 6
) {
  return;
}

    const iso = formatISO(clickedDate);

    if (festivita[iso]) {
      return;
    }

    const sportelloTrovato = Object.keys(sportelli).find(
      (s) => sportelli[s].weekday === weekday
    );

    if (sportelloTrovato) {
      setSelectedSportello(sportelloTrovato);
    }

    setSelectedDate(clickedDate);
  }}

  dayCellClassNames={(arg) => {
    const weekday = arg.date.getDay();
    const iso = formatISO(arg.date);

const giornoChiuso =
  chiusure.find(
    (c:any) =>
      c.DATA === iso &&
      c.SPORTELLO === selectedSportello
  );

    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);

    if (festivita[iso]) {
      return ['bg-red-200'];
    }

if (giornoChiuso) {
  return ['bg-red-200'];
}
    
    if (arg.date < oggi) {
      return ['bg-gray-200'];
    }

    if (weekday === currentSportello.weekday) {
      if (isSelectedDate(arg.date)) {
        return ['bg-blue-500', 'text-white'];
      }
      return ['bg-green-100'];
    }

    return ['bg-gray-100'];
  }}

  dayCellContent={(arg) => {
    const iso = formatISO(arg.date);

    return (
      <div className="text-center">
        <div>{arg.dayNumberText}</div>
        {festivita[iso] && (
          <div className="text-[10px] font-bold text-red-700">
            {festivita[iso]}
          </div>
        )}
      </div>
    );
  }}
/>
<div className="mt-6 bg-white p-4 rounded-2xl shadow space-y-2">

  <h3 className="font-bold text-lg mb-2">Legenda</h3>

  <div className="flex items-center gap-2">
    <div className="w-4 h-4 bg-green-100 border"></div>
    <span>Giorno disponibile</span>
  </div>

  <div className="flex items-center gap-2">
    <div className="w-4 h-4 bg-red-200 border"></div>
    <span>Giorno festivo / non disponibile</span>
  </div>

  <div className="flex items-center gap-2">
    <div className="w-4 h-4 bg-gray-200 border"></div>
    <span>Giorno passato (bloccato prenotazioni)</span>
  </div>

  <div className="flex items-center gap-2">
    <div className="w-4 h-4 bg-blue-500"></div>
    <span>Giorno selezionato</span>
  </div>

</div>
          </div>

          <div>

            {selectedDate && (
              <>
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-3xl p-6 shadow-2xl mb-6 border-4 border-blue-300">

                  <div className="text-3xl font-bold">
                    {selectedSportello}
                  </div>

                  <div className="mt-4 text-2xl font-extrabold bg-white text-blue-700 inline-block px-5 py-3 rounded-2xl shadow-lg">
                    📅{' '}
                    {formatDate(
                      selectedDate
                    )}
                  </div>

{chiusuraGiorno && (
  <div className="mt-4 bg-red-100 border-2 border-red-300 text-red-800 p-4 rounded-2xl font-bold">
    🔴 Sportello chiuso
    <br />
    Motivo: {chiusuraGiorno.MOTIVO}
  </div>
)}

{sportelliDelGiorno.length > 1 && (
  <div className="mt-4 flex flex-wrap gap-2">
    {sportelliDelGiorno.map((sportello) => (
      <button
        key={sportello}
        onClick={() =>
          setSelectedSportello(sportello)
        }
        className={`px-4 py-2 rounded-xl font-bold ${
          selectedSportello === sportello
            ? 'bg-white text-blue-700'
            : 'bg-blue-700 text-white'
        }`}
      >
        {sportello}
      </button>
    ))}
  </div>
)}

                </div>

                <div className="grid gap-4">

                  {slots.map(
                    (
                      slot: string
                    ) => {
                      const key =
                        `${selectedSportello}-${formatDate(
                          selectedDate
                        )}-${slot}`;

                      const booking =
                        appointments[key];
const now = new Date();

const inizioSlot =
  slot.split(' - ')[0];

const [ore, minuti] =
  inizioSlot.split(':');

const dataOraSlot =
  new Date(selectedDate);

dataOraSlot.setHours(
  Number(ore),
  Number(minuti),
  0,
  0
);

const limitePrenotazione =
  new Date(dataOraSlot);

limitePrenotazione.setHours(
  limitePrenotazione.getHours() - 2
);

const slotPrenotabile =
  now < limitePrenotazione;

const sportelloChiuso =
  !!chiusuraGiorno;
        
                      return (
                        <div
                          key={slot}
                          className={`p-5 rounded-3xl shadow-lg ${
                            booking
                              ? 'bg-red-200'
                              : 'bg-white'
                          }`}
                        >
                          <div className="text-2xl font-bold">
                            {slot}
                          </div>

                          {booking ? (
                        <div>
  <div className="mt-3 text-lg font-bold">
    👤 {booking.nome} {booking.cognome}
  </div>

  {!isPastDate(selectedDate) && (
    <button
      onClick={() =>
        setSelectedBooking({
          ...booking,
          slot,
          key,
          date: selectedDate,
        })
      }
      className="mt-3 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl font-bold"
    >
      Apri appuntamento
    </button>
  )}

{isPastDate(selectedDate) && (
  <button
    onClick={() =>
      setSelectedBooking({
        ...booking,
        slot,
        key,
        date: selectedDate,
      })
    }
    className="mt-3 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-xl font-bold"
  >
    Visualizza dettagli
  </button>
)}
</div>
                      ) : (
                            <>
<div className="mt-2 text-gray-500">
  {sportelloChiuso
    ? 'Sportello chiuso'
    : slotPrenotabile
      ? 'Disponibile'
      : 'Non più prenotabile'}
</div>

                              <button
  disabled={
    !slotPrenotabile ||
    sportelloChiuso
  }
  onClick={() => {

  const oggi =
    new Date();

  oggi.setHours(
    0,
    0,
    0,
    0
  );

  const dataSelezionata =
    new Date(
      selectedDate
    );

  dataSelezionata.setHours(
    0,
    0,
    0,
    0
  );

  if (
    dataSelezionata <
    oggi
  ) {
    return;
  }

  setSelectedSlot(
    slot
  );
}}
                                className={`mt-4 px-4 py-2 rounded-xl font-bold text-white ${
  slotPrenotabile && !sportelloChiuso
    ? 'bg-green-500 hover:bg-green-600'
    : 'bg-gray-400 cursor-not-allowed'
}`}
                              >
                                Prenota
                              </button>
                            </>
                          )}
                        </div>
                      );
                    }
                  )}

                </div>
              </>
            )}

          </div>
        </div>
      </div>
{selectedBooking && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

    <div className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl">

      <h2 className="text-3xl font-bold mb-4">
        Dettaglio appuntamento
      </h2>

      <div className="space-y-3">
        <div><b>Nome:</b> {selectedBooking.nome}</div>
        <div><b>Cognome:</b> {selectedBooking.cognome}</div>
        <div><b>Telefono:</b> {selectedBooking.telefono}</div>
        <div><b>Email:</b> {selectedBooking.email}</div>
        <div><b>Intervento:</b> {selectedBooking.intervento}</div>
  <div>
    <b>Data:</b> {formatDateLong(selectedBooking.date)}
  </div>

  <div>
    <b>Ora:</b> {selectedBooking.slot.split(' - ')[0]}
  </div>
      </div>

      <div className="flex gap-3 mt-6">

        {isPastDate(selectedBooking.date) ? (
  <>
    <div className="text-center text-gray-500 font-bold mt-4">
      📌 Appuntamento storico (solo visualizzazione)
    </div>

    <button
      onClick={() => setSelectedBooking(null)}
      className="w-full mt-4 bg-gray-300 hover:bg-gray-400 p-3 rounded-xl font-bold"
    >
      Chiudi
    </button>
  </>
) : (
  <>
    <button
      onClick={() => {
        setFormData({
          nome: selectedBooking.nome,
          cognome: selectedBooking.cognome,
          telefono: selectedBooking.telefono,
          email: selectedBooking.email,
          intervento: selectedBooking.intervento,
        });

        setEditingBooking(selectedBooking);
        setSelectedSlot(selectedBooking.slot);
        setSelectedBooking(null);
      }}
      className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white p-3 rounded-xl font-bold"
    >
      Modifica
    </button>

    <button
  onClick={() => {

    if (
      !confirm(
        "Confermi la cancellazione dell'appuntamento?"
      )
    ) {
      return;
    }

    fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
  azione: 'CANCELLA',
  data: formatISO(selectedBooking.date),
  ora: selectedBooking.slot,
  sportello: selectedBooking.sportello || selectedSportello,
  operatore: utenteLoggato,
}),
    });

const updated = {
  ...appointments,
};

delete updated[selectedBooking.key];

setAppointments(updated);

setTimeout(() => {
  window.location.reload();
}, 5000);
    setSelectedBooking(null);
  }}
  className="flex-1 bg-red-500 hover:bg-red-600 text-white p-3 rounded-xl font-bold"
>
  Elimina
</button>

{ruoloUtente === 'ADMIN' && (

<button
  onClick={() => {
    if (!selectedBooking.telefono) {
      alert(
        'Numero di telefono mancante per questo utente.'
      );
      return;
    }

    const telefono =
      selectedBooking.telefono.replace(
        /\D/g,
        ''
      );

    const indirizzo =
      sportelli[selectedSportello]
        ?.address || '';

    const messaggio =
      `Buongiorno, ricordiamo l'appuntamento di ${formatDateLong(
        selectedBooking.date
      )} alle ore ${selectedBooking.slot.split(' - ')[0]} con lo Sportello Digitale ${selectedSportello} in ${indirizzo}. Per eventuali comunicazioni può rispondere a questo messaggio.`;

    const url =
      `https://web.whatsapp.com/send?phone=39${telefono}&text=${encodeURIComponent(
        messaggio
      )}`;

    window.open(url, '_blank');
  }}
  className="flex-1 bg-green-500 hover:bg-green-600 text-white p-3 rounded-xl font-bold"
>
  WhatsApp
</button>
)}

<button
  onClick={() => setSelectedBooking(null)}
  className="flex-1 bg-gray-300 hover:bg-gray-400 p-3 rounded-xl font-bold"
>
  Chiudi
</button>
  </>
)}

      </div>

    </div>

  </div>
)}
          {selectedSlot && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

          <div className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl overflow-y-auto max-h-[90vh]">

            <h2 className="text-3xl font-bold mb-4">
              Nuovo Appuntamento
            </h2>

            <input
              type="text"
              placeholder="Cerca utente..."
              value={searchUser}
              onChange={(e) =>
                setSearchUser(
                  e.target.value
                )
              }
              className="w-full p-3 border rounded-xl mb-4"
            />

            {searchUser && (
              <div className="border rounded-xl mb-4">

                {filteredUsers.map(
                  (
                    utente,
                    index
                  ) => (
                    <div
                      key={index}
                      onClick={() =>
                        selectUser(
                          utente
                        )
                      }
                      className="p-3 hover:bg-gray-100 cursor-pointer"
                    >
                      {
                        utente.nome
                      }{' '}
                      {
                        utente.cognome
                      }
                    </div>
                  )
                )}

              </div>
            )}

            {utenteBloccato && (
              <div className="bg-red-600 text-white p-3 rounded-xl mb-4 font-bold">
                ⚠️ ATTENZIONE! Utente bloccato. Non è possibile prenotare appuntamenti con questo utente. Verificare su portale.
              </div>
            )}

            {error && (
              <div className="bg-red-100 text-red-700 p-3 rounded-xl mb-4">
                {error}
              </div>
            )}

            <div className="space-y-4">

              <input
                type="text"
                placeholder="Nome *"
                value={formData.nome}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    nome:
                      e.target.value,
                  })
                }
                className="w-full p-3 border rounded-xl"
              />

              <input
                type="text"
                placeholder="Cognome *"
                value={formData.cognome}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    cognome:
                      e.target.value,
                  })
                }
                className="w-full p-3 border rounded-xl"
              />

              <div>
                <input
                  type="text"
                  placeholder="Telefono *"
                  value={
                    formData.telefono
                  }
                  onChange={(e) =>
                    handlePhoneChange(
                      e.target.value
                    )
                  }
                  className="w-full p-3 border rounded-xl"
                />

                {phoneError && (
                  <div className="text-red-600 text-sm font-semibold mt-1">
                    {phoneError}
                  </div>
                )}
              </div>

              <input
                type="email"
                placeholder="Email *"
                value={formData.email}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    email:
                      e.target.value,
                  })
                }
                className="w-full p-3 border rounded-xl"
              />

              <textarea
                placeholder="Motivo intervento *"
                value={
                  formData.intervento
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    intervento:
                      e.target.value,
                  })
                }
                className="w-full p-3 border rounded-xl h-28"
              />

              <div>

                <label className="font-bold">
                  Ripeti per settimane
                </label>

                <input
                  type="number"
                  min="1"
                  max="52"
                  value={
                    repeatWeeks
                  }
                  onChange={(e) =>
                    setRepeatWeeks(
                      Number(
                        e.target.value
                      )
                    )
                  }
                  className="w-full p-3 border rounded-xl mt-2"
                />

              </div>

            </div>

            <div className="flex gap-4 mt-6">

              <button
                onClick={
                  saveAppointment
                }
                className="flex-1 bg-green-500 hover:bg-green-600 text-white p-3 rounded-xl font-bold"
              >
                Salva
              </button>

<button
  onClick={() => {
    setSelectedSlot(null);
    setUtenteBloccato(false);
    setSearchUser('');

    setFormData({
      nome: '',
      cognome: '',
      telefono: '',
      email: '',
      intervento: '',
    });
  }}
  className="flex-1 bg-gray-300 hover:bg-gray-400 p-3 rounded-xl font-bold"
>
  Annulla
</button>

            </div>

          </div>
        </div>
       )}

      {showHistoryModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

          <div className="bg-white p-8 rounded-3xl w-full max-w-2xl shadow-2xl overflow-y-auto max-h-[90vh]">

            <div className="flex justify-between items-center mb-5">
              <h2 className="text-3xl font-bold">
                🔎 Storico appuntamenti
              </h2>

              <button
                onClick={() => {
                  setShowHistoryModal(false);
                  setHistorySearch('');
                }}
                className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-xl font-bold"
              >
                ✕
              </button>
            </div>

            <input
              type="text"
              autoFocus
              placeholder="Inserisci nome e cognome..."
              value={historySearch}
              onChange={(e) =>
                setHistorySearch(e.target.value)
              }
              className="w-full p-4 border-2 rounded-xl text-lg"
            />

            {!historySearch.trim() && (
              <div className="mt-5 text-gray-500 text-center">
                Inserisci il nome o il cognome dell'utente
                per cercare gli appuntamenti.
              </div>
            )}

            {historySearch.trim() &&
              searchedHistoryAppointments.length === 0 && (
                <div className="mt-5 bg-yellow-100 text-yellow-800 p-4 rounded-xl font-semibold">
                  Nessun appuntamento trovato per questo utente.
                </div>
              )}

            {historySearch.trim() &&
              pastHistoryAppointments.length > 0 && (
                <div className="mt-6">

                  <h3 className="text-2xl font-bold mb-3">
                    📋 Appuntamenti passati
                  </h3>

                  <div className="space-y-3">

                    {pastHistoryAppointments.map(
                      (item: any) => (
                        <div
                          key={item.key}
                          className="bg-gray-100 rounded-2xl p-4 border"
                        >

                          <div className="font-bold text-lg">
                            {item.booking.nome}{' '}
                            {item.booking.cognome}
                          </div>

                          <div className="mt-2">
                            📅{' '}
                            {formatDate(
                              item.date
                            )}
                          </div>

                          <div>
                            🕐{' '}
                            {item.slot}
                          </div>

                          <div>
                            📍{' '}
                            {item.sportello}
                          </div>

                          <div className="mt-2">
                            <b>Motivo intervento:</b>{' '}
                            {item.booking.intervento ||
                              'Non indicato'}
                          </div>

                        </div>
                      )
                    )}

                  </div>
                </div>
              )}

            {historySearch.trim() &&
              futureHistoryAppointments.length > 0 && (
                <div className="mt-8">

                  <h3 className="text-2xl font-bold mb-3">
                    📅 Appuntamenti futuri
                  </h3>

                  <div className="space-y-3">

                    {futureHistoryAppointments.map(
                      (item: any) => (
                        <div
                          key={item.key}
                          className="bg-blue-50 rounded-2xl p-4 border-2 border-blue-200"
                        >

                          <div className="font-bold text-lg">
                            {item.booking.nome}{' '}
                            {item.booking.cognome}
                          </div>

                          <div className="mt-2">
                            📅{' '}
                            {formatDate(
                              item.date
                            )}
                          </div>

                          <div>
                            🕐{' '}
                            {item.slot}
                          </div>

                          <div>
                            📍{' '}
                            {item.sportello}
                          </div>

                          <div className="mt-2">
                            <b>Motivo intervento:</b>{' '}
                            {item.booking.intervento ||
                              'Non indicato'}
                          </div>

                        </div>
                      )
                    )}

                  </div>
                </div>
              )}

            {historySearch.trim() &&
              searchedHistoryAppointments.length > 0 &&
              pastHistoryAppointments.length === 0 &&
              futureHistoryAppointments.length === 0 && (
                <div className="mt-5 text-gray-500">
                  Nessun appuntamento passato o futuro trovato.
                </div>
              )}

            <button
              onClick={() => {
                setShowHistoryModal(false);
                setHistorySearch('');
              }}
              className="w-full mt-8 bg-gray-300 hover:bg-gray-400 p-3 rounded-xl font-bold"
            >
              Chiudi
            </button>

          </div>
        </div>
      )}

    </main>
  );
}