// Får det här bygget ha provlägen (?prova=, #4458)? I källträdet och i produktion: nej. Bygget för dev (scripts/provlage.py) skriver om den
// här filen i dist/ till true. Ändra inte värdet här; scripts/validate-site.py underkänner ett produktionsbygge som har provlägen på.
export const PROVLAGE = false;
