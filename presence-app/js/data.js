// ===== DATA MODEL =====
const DB = {
  prof: { name: "Prof. Mbarga Jean", dept: "Département Informatique", initials: "MB" },

  students: [
    { id: "UDL-2023-0127", name: "Ngo Kamga Solange",   initials: "NK", av: "av-teal",  status: "present", absences: 0,  pct: 100 },
    { id: "UDL-2022-0089", name: "Balla Théophile",     initials: "BT", av: "av-blue",  status: "late",    absences: 1,  pct: 88  },
    { id: "UDL-2023-0045", name: "Ateba Martin",        initials: "AM", av: "av-blue",  status: "present", absences: 0,  pct: 96  },
    { id: "UDL-2021-0210", name: "Foka Ngono Pierre",   initials: "FN", av: "av-amber", status: "present", absences: 1,  pct: 93  },
    { id: "UDL-2023-0303", name: "Tsafack Honoré",      initials: "TH", av: "av-red",   status: "absent",  absences: 4,  pct: 62  },
    { id: "UDL-2022-0154", name: "Essomba Olivia",      initials: "EO", av: "av-teal",  status: "present", absences: 0,  pct: 97  },
    { id: "UDL-2023-0072", name: "Mbassi Benoît",       initials: "MB", av: "av-blue",  status: "absent",  absences: 3,  pct: 71  },
    { id: "UDL-2022-0198", name: "Kenfack Fatima",      initials: "KF", av: "av-amber", status: "late",    absences: 1,  pct: 85  },
    { id: "UDL-2023-0401", name: "Djomo Claude",        initials: "DC", av: "av-blue",  status: "present", absences: 0,  pct: 91  },
    { id: "UDL-2022-0310", name: "Ntolo Sandra",        initials: "NS", av: "av-teal",  status: "present", absences: 2,  pct: 79  },
    { id: "UDL-2023-0512", name: "Ayuk Emmanuel",       initials: "AE", av: "av-amber", status: "absent",  absences: 5,  pct: 54  },
    { id: "UDL-2021-0099", name: "Mbida Chantal",       initials: "MC", av: "av-teal",  status: "present", absences: 0,  pct: 100 },
  ],

  sessions: [
    { id: 1, course: "Algorithmes L2",      time: "07:30 – 09:30", room: "Amphi B",   status: "ended",    date: "2026-04-11" },
    { id: 2, course: "Réseaux L3",          time: "10:00 – 12:00", room: "Salle 204", status: "active",   date: "2026-04-11" },
    { id: 3, course: "Bases de données M1", time: "14:00 – 16:00", room: "Salle 101", status: "upcoming", date: "2026-04-11" },
    { id: 4, course: "Algorithmes L2",      time: "07:30 – 09:30", room: "Amphi B",   status: "ended",    date: "2026-04-10" },
    { id: 5, course: "Réseaux L3",          time: "10:00 – 12:00", room: "Salle 204", status: "ended",    date: "2026-04-09" },
  ],

  weekData: [
    { day: "L", pct: 82 },
    { day: "M", pct: 75 },
    { day: "Me", pct: 90 },
    { day: "J", pct: 74 },
    { day: "V", pct: 0  },
  ],

  courses: ["Réseaux L3", "Algorithmes L2", "Bases de données M1"],

  courseStats: [
    { name: "Réseaux L3",          pct: 74 },
    { name: "Algorithmes L2",      pct: 82 },
    { name: "Bases de données M1", pct: 79 },
  ],

  scanLog: [
    { name: "Ngo Kamga Solange", id: "UDL-2023-0127", time: "10:04", ok: true,  av: "av-teal",  initials: "NK" },
    { name: "Balla Théophile",   id: "UDL-2022-0089", time: "10:18", ok: true,  av: "av-blue",  initials: "BT", late: true },
  ],

  demoPool: [
    { name: "Essomba Olivia",   id: "UDL-2022-0154", time: "10:31", ok: true,  av: "av-teal",  initials: "EO" },
    { name: "Ateba Martin",     id: "UDL-2023-0045", time: "10:33", ok: true,  av: "av-blue",  initials: "AM" },
    { name: "QR invalide",      id: "???",           time: "",      ok: false, av: "av-red",   initials: "??" },
    { name: "Mbassi Benoît",    id: "UDL-2023-0072", time: "10:37", ok: true,  av: "av-blue",  initials: "MB" },
    { name: "Kenfack Fatima",   id: "UDL-2022-0198", time: "10:39", ok: true,  av: "av-amber", initials: "KF", late: true },
  ],

  notifications: [
    { text: "Tsafack Honoré — 4e absence consécutive (Réseaux L3)", time: "Il y a 2h", read: false },
    { text: "Ayuk Emmanuel — seuil d'absences dépassé (5/8)", time: "Il y a 3h", read: false },
    { text: "Rapport hebdomadaire généré — 92 étudiants scannés", time: "Lundi 7 Avril", read: true },
    { text: "Nouveau semestre configuré — S2 2025/2026", time: "3 Avril", read: true },
  ],
};
