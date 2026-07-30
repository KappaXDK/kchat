# KChat Web

Chat privata tema scuro ospitabile su GitHub Pages, con autenticazione email, database e aggiornamenti in tempo reale tramite Supabase.

## Configurazione rapida

1. Crea un progetto su Supabase.
2. Apri SQL Editor, incolla `setup.sql`, sostituisci le due email di esempio e premi Run.
3. In Project Settings > API copia Project URL e la chiave `anon` / `publishable` dentro `config.js`.
4. Carica tutti i file in un repository GitHub.
5. In GitHub: Settings > Pages > Build and deployment > Deploy from a branch > `main` e `/ (root)` > Save.
6. Apri l'indirizzo mostrato da GitHub Pages.
7. In Supabase: Authentication > URL Configuration. Imposta Site URL con l'indirizzo GitHub Pages e aggiungilo ai Redirect URLs.
8. In Supabase: Authentication > Providers > Email, lascia attivo Email provider e Magic Link.

## Sicurezza

La chiave anon/publishable può stare nel browser: i permessi reali sono applicati dalle policy RLS del database. Non inserire mai la `service_role` key nel repository.
La lista autorizzati si modifica solo da Supabase eseguendo, per esempio:

```sql
insert into public.allowed_users(email) values ('nuovo@esempio.it');
```

Per rimuovere un accesso:

```sql
delete from public.allowed_users where email = 'nuovo@esempio.it';
```
