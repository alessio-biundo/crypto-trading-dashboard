import { usePortfolio } from '../hooks/usePortfolio';

type LangType = 'IT' | 'EN' | 'FR';

// Dizionario completo delle traduzioni per la pagina Profilo
const t = {
  IT: {
    title: "Impostazioni Profilo",
    subtitle: "Gestisci le tue informazioni personali",
    sectionTitle: "Informazioni Personali",
    firstName: "Nome",
    lastName: "Cognome",
    email: "Email",
    phone: "Telefono",
    saveBtn: "Salva Impostazioni"
  },
  EN: {
    title: "Profile Settings",
    subtitle: "Manage your personal information",
    sectionTitle: "Personal Information",
    firstName: "First Name",
    lastName: "Last Name",
    email: "Email",
    phone: "Phone Number",
    saveBtn: "Save Settings"
  },
  FR: {
    title: "Paramètres du Profil",
    subtitle: "Gérez vos informations personnelles",
    sectionTitle: "Informations Personnelles",
    firstName: "Prénom",
    lastName: "Nom",
    email: "E-mail",
    phone: "Téléphone",
    saveBtn: "Enregistrer ias Paramètres"
  }
};

export default function Profile() {
  // Preleva il tema scuro e la lingua globale dallo store di Zustand
  const isDarkMode = usePortfolio((state) => state.isDarkMode);
  const lang = (usePortfolio((state) => (state as any).language) as LangType) || 'IT';

  return (
    <main className={`flex-1 h-full flex flex-col overflow-y-auto pb-16 md:pb-0 transition-colors duration-200 ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* NAVBAR IN ALTO TRADOTTA */}
      <header className="h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white m-0">{t[lang].title}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t[lang].subtitle}</p>
        </div>
      </header>

      {/* CONTENUTO INIZIALE */}
      <div className="p-8 max-w-4xl w-full mx-auto">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-6">{t[lang].sectionTitle}</h3>
          
          {/* CONTENITORE GRIGLIA RESPONSIVE */}
          <div className="flex flex-col md:grid md:grid-cols-2 gap-6">
            
            {/* CAMPO NOME */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t[lang].firstName}
              </label>
              <input 
                type="text" 
                defaultValue="Mario"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-emerald-500 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900 transition-colors"
              />
            </div>

            {/* CAMPO COGNOME */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t[lang].lastName}
              </label>
              <input 
                type="text" 
                defaultValue="Rossi"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-emerald-500 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900 transition-colors"
              />
            </div>

            {/* CAMPO EMAIL */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t[lang].email}
              </label>
              <input 
                type="email" 
                defaultValue="mario.rossi@example.com"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-emerald-500 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900 transition-colors"
              />
            </div>

            {/* CAMPO TELEFONO */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t[lang].phone}
              </label>
              <input 
                type="tel" 
                defaultValue="+39 333 1234567"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-emerald-500 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900 transition-colors"
              />
            </div>

          </div>

          {/* BOTTONE SALVA OUTSIDE GRIGLIA */}
          <div className="mt-8 flex justify-end">
            <button className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors cursor-pointer">
              {t[lang].saveBtn}
            </button>
          </div>

        </div>
      </div>
    </main>
  );
}